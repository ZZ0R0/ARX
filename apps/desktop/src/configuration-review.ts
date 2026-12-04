/** Human-reviewed publication conditions. No comparison to inventory or version inference. */
export type Verdict='met'|'not-met'|'unknown';
export type Criterion={kind:'criterion';id:string;name:string;affected:boolean;bounds:string[]};
export type Group={kind:'group';id:string;operator:'AND'|'OR'|'unspecified';negate:boolean;children:Node[]};
export type Node=Criterion|Group;
export type Decision={verdict:Verdict;evidence:string};
export type Review={id:string;revision:string;status:string;groups:Group[]};
const obj=(v:unknown):Record<string,unknown>=>{if(!v||typeof v!=='object'||Array.isArray(v))throw new Error('Invalid NVD object');return v as Record<string,unknown>;};
const array=(v:unknown):unknown[]=>{if(v===undefined)return [];if(!Array.isArray(v))throw new Error('Invalid NVD array');return v;};
const str=(v:unknown,max:number):string=>{if(typeof v!=='string'||!v.trim()||v.length>max||/[\x00-\x1f\x7f]/.test(v))throw new Error('Invalid NVD field');return v;};
export function readConfiguration(raw:string,id:string):Review{
 if(new TextEncoder().encode(raw).length>64*1024*1024)throw new Error('Page exceeds 64 MiB');
 if(!/^CVE-\d{4}-\d{4,19}$/.test(id))throw new Error('Select an exact CVE identifier');
 const page=obj(JSON.parse(raw));if(page.version!=='2.0'||page.format!=='NVD_CVE')throw new Error('Expected original NVD CVE 2.0 page');
 const rows=array(page.vulnerabilities);if(rows.length>20000)throw new Error('Too many records');
 const found=rows.map(r=>obj(obj(r).cve)).filter(r=>r.id===id);if(found.length!==1)throw new Error('Exact record missing or duplicated');
 const cve=found[0];let count=0;
 function group(rawNode:unknown,path:string,depth:number):Group{
  if(++count>512||depth>8)throw new Error('Configuration exceeds review limits');
  const n=obj(rawNode),op=n.operator??'unspecified',negate=n.negate??false;
  if((op!=='AND'&&op!=='OR'&&op!=='unspecified')||typeof negate!=='boolean')throw new Error('Unsupported group expression');
  const children:Node[]=[];
  for(const [i,x] of array(n.cpeMatch).entries()){
   if(++count>512)throw new Error('Too many criteria');const r=obj(x),name=str(r.criteria,8192);
   if(!name.startsWith('cpe:2.3:')||typeof r.vulnerable!=='boolean')throw new Error('Invalid criterion');
   const bounds=['versionStartIncluding','versionStartExcluding','versionEndIncluding','versionEndExcluding'].filter(k=>r[k]!==undefined).map(k=>`${k}: ${str(r[k],512)}`);
   children.push({kind:'criterion',id:`${path}.m${i+1}`,name,affected:r.vulnerable,bounds});
  }
  for(const key of ['nodes','children'])for(const [i,x] of array(n[key]).entries())children.push(group(x,`${path}.${key}${i+1}`,depth+1));
  return {kind:'group',id:path,operator:op,negate,children};
 }
 return {id,revision:str(cve.lastModified??'Not supplied',128),status:str(cve.vulnStatus??'Unknown',120),groups:array(cve.configurations).map((g,i)=>group(g,`C${i+1}`,0))};
}
export function evaluate(n:Node,decisions:Readonly<Record<string,Decision>>):Verdict{
 if(n.kind==='criterion'){const d=decisions[n.id];return d?.evidence.trim()&&(d.verdict==='met'||d.verdict==='not-met')?d.verdict:'unknown';}
 const values=n.children.map(c=>evaluate(c,decisions));let result:Verdict='unknown';
 if(values.length){if(n.operator==='AND')result=values.includes('not-met')?'not-met':values.every(v=>v==='met')?'met':'unknown';else if(n.operator==='OR')result=values.includes('met')?'met':values.every(v=>v==='not-met')?'not-met':'unknown';else if(values.length===1)result=values[0];}
 return n.negate?(result==='met'?'not-met':result==='not-met'?'met':'unknown'):result;
}
export function reviewDocument(review:Review,decisions:Readonly<Record<string,Decision>>,component:string,sourceDigest:string):string{
 if(!component.trim()||component.length>512)throw new Error('Describe the independently reviewed component or environment');
 if(!/^[a-f0-9]{64}$/.test(sourceDigest))throw new Error('Missing source digest');
 const rows:string[]=[];function visit(n:Node){if(n.kind==='group'){rows.push(`${n.id} | ${n.operator} | negate=${n.negate} | ${evaluate(n,decisions)}`);n.children.forEach(visit);}else{rows.push(`${n.id} | ${evaluate(n,decisions)} | affected flag=${n.affected}\n  ${n.name}\n  ${n.bounds.join('; ')}\n  Evidence: ${decisions[n.id]?.evidence.trim()||'Not supplied'}`);}}
 review.groups.forEach(visit);
 return [`Publication condition worksheet — ${review.id}`,`Source revision: ${review.revision}`,`Source page SHA-256: ${sourceDigest}`,`Publication status: ${review.status}`,`Component / environment: ${component.trim()}`, 'Human assertions only; no automatic asset matching, patch validation, vulnerability finding or exploitability verdict.',...rows].join('\n\n');
}
