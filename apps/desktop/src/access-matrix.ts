// Offline reconciliation of independently supplied policy and observed decisions.
export const MAX_MATRIX_BYTES=256*1024;
export type Decision='allow'|'deny'|'unknown';
export type MatrixRow={id:string;principal:string;resource:string;action:string;decision:Decision};
export type MatrixStatus='consistent'|'different'|'unresolved'|'not-covered';
export type MatrixResult={id:string;status:MatrixStatus;reason:string};
const alias=/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}(?![\s\S])/;
const header='control_id\tprincipal_alias\tresource_alias\taction\tdecision';
export function readMatrix(raw:string,policy:boolean):MatrixRow[]{
 if(new TextEncoder().encode(raw).length>MAX_MATRIX_BYTES)throw new Error('Matrix exceeds 256 KiB');
 const lines=raw.replace(/\r\n/g,'\n').split('\n');
 if(lines[lines.length-1]==='')lines.pop();
 if(lines.shift()!==header||lines.length<1||lines.length>1000)throw new Error('Expected the matrix header and 1–1000 rows');
 const ids=new Set<string>(),tuples=new Set<string>();
 return lines.map((line,i)=>{
  const parts=line.split('\t');
  if(parts.length!==5||parts.slice(0,4).some(v=>!alias.test(v)))throw new Error(`Invalid aliases or columns on line ${i+2}`);
  const [id,principal,resource,action,decision]=parts;
  if(decision!=='allow'&&decision!=='deny'&&(policy||decision!=='unknown'))throw new Error(`Invalid decision on line ${i+2}`);
  const tuple=JSON.stringify([principal,resource,action]);
  if(ids.has(id)||tuples.has(tuple))throw new Error(`Duplicate control or tuple on line ${i+2}`);
  ids.add(id);tuples.add(tuple);
  return {id,principal,resource,action,decision};
 });
}
export function reviewMatrix(policy:MatrixRow[],observed:MatrixRow[]):MatrixResult[]{
 const byId=new Map(observed.map(r=>[r.id,r])),policyIds=new Set(policy.map(r=>r.id));
 const result:MatrixResult[]=policy.map(p=>{
  const o=byId.get(p.id);
  if(!o)return {id:p.id,status:'unresolved',reason:'No corresponding observation'};
  if(p.principal!==o.principal||p.resource!==o.resource||p.action!==o.action)return {id:p.id,status:'unresolved',reason:'Control identity or scope differs'};
  if(o.decision==='unknown')return {id:p.id,status:'unresolved',reason:'Observation explicitly unknown'};
  return {id:p.id,status:p.decision===o.decision?'consistent':'different',reason:p.decision===o.decision?'Recorded decision matches policy':'Recorded decision differs from policy'};
 });
 for(const o of observed)if(!policyIds.has(o.id))result.push({id:o.id,status:'not-covered',reason:'No policy control with this identifier'});
 return result;
}
export function matrixSummary(rows:MatrixResult[],policyDigest:string,observationDigest:string,scope:string):string{
 if(!/^[a-f0-9]{64}$/.test(policyDigest)||!/^[a-f0-9]{64}$/.test(observationDigest)||!scope.trim()||scope.length>512||/[\u0000-\u001f\u007f]/.test(scope))throw new Error('Invalid review provenance');
 return JSON.stringify({schema_version:1,kind:'documentary-access-matrix-review',scope:scope.trim(),policy_sha256:policyDigest,observation_sha256:observationDigest,rows,limitations:'Explicit documentary comparison only. No effective-access, compliance or vulnerability verdict.'},null,2);
}
