import {parsePolicyExtract} from './baseline-review';

/** Offline comparison of owner-approved controls against explicitly reviewed settings. */
export type Test = {op:'present'} | {op:'exact';value:string} | {op:'one-of';values:string[]} | {op:'integer-range';min?:string;max?:string} | {op:'contains-all';values:string[]};
export type Control={id:string;key:string;description:string;test:Test};
export type Policy={schema_version:1;id:string;revision:string;controls:Control[]};
export type Status='satisfied'|'different'|'unresolved';
export type Result={id:string;key:string;description:string;operator:Test['op'];status:Status;reason:string};
export const MAX_POLICY_BYTES=256*1024;
const obj=(x:unknown):Record<string,unknown>=>{if(!x||typeof x!=='object'||Array.isArray(x))throw new Error('Expected object');return x as Record<string,unknown>;};
const fields=(x:Record<string,unknown>,allowed:string[])=>{if(Object.keys(x).some(k=>!allowed.includes(k)))throw new Error('Unknown policy field');};
const token=(x:unknown):string=>{if(typeof x!=='string'||!/^[A-Za-z0-9][A-Za-z0-9_.:/-]{0,127}$/.test(x))throw new Error('Invalid identifier');return x;};
const printable=(x:unknown,max=256):string=>{if(typeof x!=='string'||!x.trim()||x.length>max||/[\x00-\x1f\x7f]/.test(x))throw new Error('Invalid printable value');return x;};
const integer=(x:unknown):string=>{if(typeof x!=='string'||! /^-?(?:0|[1-9][0-9]{0,63})$/.test(x))throw new Error('Expected canonical decimal integer (up to 64 digits)');return x;};
const list=(x:unknown,commaFree:boolean):string[]=>{if(!Array.isArray(x)||!x.length||x.length>64)throw new Error('Expected 1–64 unique values');const values=x.map(v=>printable(v));if(new Set(values).size!==values.length||values.some(v=>commaFree&&(v.includes(',')||v.trim()!==v)))throw new Error('Invalid or duplicate list value');return values;};
function readTest(input:unknown):Test{
 const t=obj(input);
 switch(t.op){
  case 'present': fields(t,['op']);return {op:'present'};
  case 'exact': fields(t,['op','value']);return {op:'exact',value:printable(t.value)};
  case 'one-of': fields(t,['op','values']);return {op:'one-of',values:list(t.values,false)};
  case 'contains-all': fields(t,['op','values']);return {op:'contains-all',values:list(t.values,true)};
  case 'integer-range': {
   fields(t,['op','min','max']);const min=t.min===undefined?undefined:integer(t.min),max=t.max===undefined?undefined:integer(t.max);
   if(min===undefined&&max===undefined)throw new Error('Specify at least one inclusive boundary');
   if(min!==undefined&&max!==undefined&&BigInt(min)>BigInt(max))throw new Error('Reversed integer range');
   return {op:'integer-range',min,max};
  }
  default:throw new Error('Unsupported control operator');
 }
}
export function readPolicy(raw:string):Policy{
 if(new TextEncoder().encode(raw).length>MAX_POLICY_BYTES)throw new Error('Policy exceeds 256 KiB');
 const p=obj(JSON.parse(raw));fields(p,['schema_version','id','revision','controls']);
 if(p.schema_version!==1||!Array.isArray(p.controls)||!p.controls.length||p.controls.length>512)throw new Error('Expected policy schema 1 with 1–512 controls');
 const seen=new Set<string>();const controls=p.controls.map(x=>{const c=obj(x);fields(c,['id','key','description','test']);const id=token(c.id);if(seen.has(id))throw new Error('Duplicate control identifier');seen.add(id);return {id,key:token(c.key),description:printable(c.description,512),test:readTest(c.test)};});
 return {schema_version:1,id:token(p.id),revision:token(p.revision),controls};
}
export const readObservation=parsePolicyExtract;
function evaluate(t:Test,value:string|undefined):[Status,string]{
 if(value===undefined)return ['unresolved','Setting not declared in the reviewed extract'];
 switch(t.op){
  case 'present':return ['satisfied','Setting declared; value not evaluated'];
  case 'exact':return value===t.value?['satisfied','Exact string match']:['different','Exact string differs'];
  case 'one-of':return t.values.includes(value)?['satisfied','Value in approved set']:['different','Value outside approved set'];
  case 'contains-all':{
   const values=value.split(',').map(s=>s.trim());if(values.some(s=>!s)||new Set(values).size!==values.length)return ['unresolved','Invalid or duplicate member in observed list'];
   return t.values.every(s=>values.includes(s))?['satisfied','All required members declared']:['different','One or more required members not declared'];
  }
  case 'integer-range':{
   let v:bigint;try{v=BigInt(integer(value));}catch{return ['unresolved','Observed value is not a canonical decimal integer'];}
   return (t.min===undefined||v>=BigInt(t.min))&&(t.max===undefined||v<=BigInt(t.max))?['satisfied','Within inclusive bounds']:['different','Outside inclusive bounds'];
  }
 }
}
export function reviewControls(policy:Policy,observed:ReadonlyMap<string,string>):Result[]{
 return policy.controls.map(c=>{const [status,reason]=evaluate(c.test,observed.get(c.key));return {id:c.id,key:c.key,description:c.description,operator:c.test.op,status,reason};});
}
export function policySummary(policy:Policy,rows:readonly Result[],policyHash:string,observationHash:string,scope:string):string{
 if(![policyHash,observationHash].every(x=>/^[a-f0-9]{64}$/.test(x)))throw new Error('Missing source digest');
 const context=printable(scope,512);
 return JSON.stringify({schema_version:1,kind:'documentary-policy-review',policy:{id:policy.id,revision:policy.revision,sha256:policyHash},observation_sha256:observationHash,reviewed_scope:context,limitations:'Comparison of declared settings only; no live validation, vulnerability or compliance verdict. Values and descriptions omitted.',results:rows.map(({id,key,operator,status,reason})=>({id,key,operator,status,reason}))},null,2)+'\n';
}
