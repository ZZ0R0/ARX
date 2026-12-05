/** Local dpkg inventory declarations. Never attached to a mission or target. */
import {compareDebian} from './debian-version';
export const MAX_LOCAL_INVENTORY_BYTES=4*1024*1024;
export type LocalPackage={name:string;arch:string;version:string;sourceName?:string;sourceVersion?:string};
export type LocalPackageChange={key:string;kind:'equal'|'different'|'later-only'|'earlier-only';before?:LocalPackage;after?:LocalPackage;order?:number};
const states=new Set(['not-installed','config-files','half-installed','unpacked','half-configured','triggers-awaited','triggers-pending','installed']);
const key=(r:LocalPackage)=>`${r.name}:${r.arch}`;
export function readLocalPackages(raw:string):LocalPackage[]{
 if(!raw||new TextEncoder().encode(raw).length>MAX_LOCAL_INVENTORY_BYTES)throw new Error('Choose a nonempty local inventory up to 4 MiB.');
 const lines=raw.split('\n');if(lines[lines.length-1]==='')lines.pop();
 if(lines.length>25000)throw new Error('Inventory exceeds 25,000 package declarations.');
 const rows=new Map<string,LocalPackage>();
 for(const line of lines){
  const fields=line.split('\t');if((fields.length!==4&&fields.length!==6)||!states.has(fields[0]))throw new Error('Unexpected dpkg-query record.');
  if(fields[0]!=='installed')continue;
  const [,name,arch,version,sourceName,sourceVersion]=fields;
  if(!/^[a-z0-9][a-z0-9+.-]{1,255}$/.test(name)||!/^[a-z0-9][a-z0-9-]{0,63}$/.test(arch)||version!==version.trim())throw new Error('Invalid installed package declaration.');
  compareDebian(version,version);
  if(fields.length===6){
   if(!/^[a-z0-9][a-z0-9+.-]{1,255}$/.test(sourceName)||!sourceVersion||sourceVersion!==sourceVersion.trim())throw new Error('Invalid source package declaration.');
   compareDebian(sourceVersion,sourceVersion);
  }
  const row:LocalPackage={name,arch,version,...(fields.length===6?{sourceName,sourceVersion}:{})};if(rows.has(key(row)))throw new Error('Duplicate package and architecture.');rows.set(key(row),row);
 }
 if(!rows.size)throw new Error('No installed packages in the source.');
 return [...rows.values()].sort((a,b)=>key(a)<key(b)?-1:key(a)>key(b)?1:0);
}
export function compareLocalPackages(before:readonly LocalPackage[],after:readonly LocalPackage[]):LocalPackageChange[]{
 const first=new Map(before.map(r=>[key(r),r])),last=new Map(after.map(r=>[key(r),r]));
 return [...new Set([...first.keys(),...last.keys()])].sort().map(key=>{
  const a=first.get(key),b=last.get(key);
  if(!a)return {key,kind:'later-only',after:b};
  if(!b)return {key,kind:'earlier-only',before:a};
  return {key,kind:a.version===b.version?'equal':'different',before:a,after:b,order:compareDebian(b.version,a.version)};
 });
}
