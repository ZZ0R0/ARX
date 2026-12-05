/** Offline comparison of supplied dictionary publications, not asset or CVE matching. */
export const MAX_CPE_BYTES=16*1024*1024;
export const CPE_FIELDS=['part','vendor','product','version','update','edition','language','sw_edition','target_sw','target_hw','other'] as const;
export type CpeField={raw:string;kind:'any'|'na'|'literal'|'pattern'};
export type CpeEntry={name:string;id:string;deprecated:boolean;replacements:string[];fields:CpeField[]};
export type CpePage={entries:CpeEntry[];total:number|null;start:number|null;unresolved:number};
export type CpeDelta={name:string;status:'same'|'changed'|'before-only'|'after-only';before?:CpeEntry;after?:CpeEntry;changes:string[]};
const obj=(x:unknown):Record<string,unknown>=>{if(!x||typeof x!=='object'||Array.isArray(x))throw new Error('Expected dictionary object');return x as Record<string,unknown>;};
const identifier=(x:unknown):string=>{if(typeof x!=='string'||!x||x.length>4096||/[\x00-\x20\x7f]/.test(x))throw new Error('Invalid dictionary identifier');return x;};
/** Split formatted-string bindings without confusing quoted colons with separators.
 * Preserve spelling exactly; this is a restricted structural inspector, not a CPE matching implementation. */
export function inspectCpe(name:string):CpeField[]{
 if(!name.startsWith('cpe:2.3:')||name.length>4096||/[^\x21-\x7e]/.test(name))throw new Error('Expected ASCII CPE 2.3 formatted string');
 const pieces:string[]=[];let field='';let escaped=false;
 for(const c of name.slice(8)){
  if(escaped){field+=c;escaped=false;continue;}
  if(c==='\\'){field+=c;escaped=true;continue;}
  if(c===':'){pieces.push(field);field='';continue;}field+=c;
 }
 if(escaped)throw new Error('Dangling escape');pieces.push(field);
 if(pieces.length!==11||pieces.some(x=>!x)||!['a','o','h','*','-'].includes(pieces[0]))throw new Error('Expected eleven nonempty CPE attributes and a valid part');
 return pieces.map(raw=>{
  if(raw==='*')return {raw,kind:'any'};if(raw==='-')return {raw,kind:'na'};
  let pattern=false;for(let i=0;i<raw.length;i++){
   if(raw[i]==='\\'){i++;if(i>=raw.length||/[A-Za-z0-9]/.test(raw[i]))throw new Error('Unsupported quoted character');continue;}
   if(raw[i]==='*'||raw[i]==='?'){pattern=true;continue;}
   if(!/[A-Za-z0-9_.-]/.test(raw[i]))throw new Error('Unsupported unquoted character');
  }
  return {raw,kind:pattern?'pattern':'literal'};
 });
}
function nonnegative(x:unknown):number|null{if(x===undefined)return null;if(typeof x!=='number'||!Number.isSafeInteger(x)||x<0)throw new Error('Invalid page counter');return x;}
export function parseCpePage(raw:string):CpePage{
 if(new TextEncoder().encode(raw).length>MAX_CPE_BYTES)throw new Error('Dictionary page exceeds 16 MiB');
 const root=obj(JSON.parse(raw));if(root.format!=='NVD_CPE'||root.version!=='2.0'||!Array.isArray(root.products)||root.products.length>10000)throw new Error('Expected a bounded NVD CPE 2.0 page');
 const names=new Set<string>(),ids=new Set<string>(),entries:CpeEntry[]=[];
 for(const item of root.products){const c=obj(obj(item).cpe),name=identifier(c.cpeName),fields=inspectCpe(name);
  if(names.has(name)||typeof c.deprecated!=='boolean')throw new Error('Duplicate name or invalid deprecation state');names.add(name);
  const id=c.cpeNameId===undefined?'':identifier(c.cpeNameId);if(id){if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)||ids.has(id.toLowerCase()))throw new Error('Invalid or duplicate dictionary UUID');ids.add(id.toLowerCase());}
  const replacements:string[]=[];const refs=c.deprecatedBy??[];if(!Array.isArray(refs)||refs.length>100)throw new Error('Invalid replacement list');
  for(const x of refs){const replacement=identifier(obj(x).cpeName);inspectCpe(replacement);if(replacement===name||replacements.includes(replacement))throw new Error('Self or duplicate replacement');replacements.push(replacement);}
  entries.push({name,id,deprecated:c.deprecated,replacements:replacements.sort(),fields});
 }
 const total=nonnegative(root.totalResults),start=nonnegative(root.startIndex);if(total!==null&&start!==null&&start+entries.length>total)throw new Error('Inconsistent dictionary page counters');
 let unresolved=0;for(const e of entries)for(const r of e.replacements)if(!names.has(r))unresolved++;
 return {entries:entries.sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0),total,start,unresolved};
}
export function compareCpePages(before:CpePage,after:CpePage):CpeDelta[]{
 const left=new Map(before.entries.map(e=>[e.name,e])),right=new Map(after.entries.map(e=>[e.name,e]));
 return [...new Set([...left.keys(),...right.keys()])].sort().map(name=>{
  const a=left.get(name),b=right.get(name);const changes:string[]=[];
  if(a&&b){if(a.id!==b.id)changes.push('dictionary UUID');if(a.deprecated!==b.deprecated)changes.push('deprecation flag');if(JSON.stringify(a.replacements)!==JSON.stringify(b.replacements))changes.push('replacement declarations');}
  return {name,before:a,after:b,changes,status:!a?'after-only':!b?'before-only':changes.length?'changed':'same'};
 });
}
