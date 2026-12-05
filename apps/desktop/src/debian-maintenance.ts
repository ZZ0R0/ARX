/** Read a local Debian Security Tracker snapshot for maintenance of the ARX computer only. */
import {compareDebian} from './debian-version';
import type {LocalPackage} from './local-package-inventory';
export const MAX_TRACKER_BYTES=128*1024*1024;
export type SourceDeclaration={name:string;version:string;binaryCount:number};
export type MaintenanceState='review-update'|'at-or-after-fix'|'not-affected-in-tracker'|'unresolved';
export type MaintenanceRow={id:string;state:MaintenanceState;status:string;fixedVersion?:string;reason:string};
const own=(o:object,k:string)=>Object.prototype.hasOwnProperty.call(o,k);
function record(v:unknown):Record<string,unknown>|null{return v!==null&&typeof v==='object'&&!Array.isArray(v)?v as Record<string,unknown>:null;}
export function sourceDeclarations(rows:readonly LocalPackage[]):SourceDeclaration[]{
 const map=new Map<string,SourceDeclaration>();
 for(const row of rows){if(!row.sourceName||!row.sourceVersion)continue;const key=`${row.sourceName}\0${row.sourceVersion}`;const old=map.get(key);if(old)old.binaryCount++;else map.set(key,{name:row.sourceName,version:row.sourceVersion,binaryCount:1});}
 return [...map.values()].sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:a.version<b.version?-1:a.version>b.version?1:0);
}
export function reviewMaintenance(snapshot:unknown,source:SourceDeclaration,suite:string):{rows:MaintenanceRow[];sourceListed:boolean;omitted:number}{
 if(!/^[a-z0-9][a-z0-9+.-]{1,255}$/.test(source.name)||!source.version||!/^[a-z][a-z0-9-]{0,31}$/.test(suite))throw new Error('Select a source declaration and an exact Debian suite codename.');
 compareDebian(source.version,source.version);
 const root=record(snapshot);if(!root)throw new Error('Expected a Debian Security Tracker JSON object.');
 if(!own(root,source.name))return {rows:[],sourceListed:false,omitted:0};
 const entries=record(root[source.name]);if(!entries)throw new Error('Invalid source package entry in tracker.');
 const rows:MaintenanceRow[]=[];let omitted=0;
 for(const [id,value] of Object.entries(entries)){
  if(!/^CVE-\d{4}-\d{4,}$/.test(id)||id.length>40){omitted++;continue;}
  if(rows.length>=25000)throw new Error('The selected source exceeds 25,000 CVE records.');
  const issue=record(value),releases=record(issue?.releases),release=releases&&own(releases,suite)?record(releases[suite]):null;
  const status=release&&typeof release.status==='string'&&['resolved','open','undetermined'].includes(release.status)?release.status:'unknown';
  const fixed=release&&typeof release.fixed_version==='string'&&release.fixed_version.length<=256?release.fixed_version:undefined;
  let state:MaintenanceState='unresolved',reason='No recognized release record or usable fixed version for this suite.';
  if(status==='resolved'&&fixed==='0'){state='not-affected-in-tracker';reason='Tracker marks the archive source as not affected (special zero marker).';}
  else if((status==='resolved'||status==='open')&&fixed&&fixed!=='0'){
   try{
    const order=compareDebian(source.version,fixed);
    if(order<0){state='review-update';reason='Local source version precedes the published fixed version; review official updates.';}
    else if(status==='resolved'){state='at-or-after-fix';reason='Local source version is at or after the published fixed version, subject to confirmed package origin.';}
    else reason='Tracker still reports an open status; version ordering alone cannot resolve it.';
   }catch{reason='Published fixed version is not supported by the Debian comparator.';}
  }else if(status==='open')reason='Tracker reports open without a usable fixed version; review vendor guidance.';
  else if(status==='undetermined')reason='Tracker reports undetermined; independent review required.';
  rows.push({id,state,status,...(fixed?{fixedVersion:fixed}:{}),reason});
 }
 rows.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
 return {rows,sourceListed:true,omitted};
}

export const MAX_MAINTENANCE_SOURCES=100;
export const MAX_MAINTENANCE_ROWS=50000;
export type SourceMaintenance={source:SourceDeclaration;sourceListed:boolean;omitted:number;rows:MaintenanceRow[];error?:string};
export type MaintenanceCounts=Record<MaintenanceState,number>;
export function maintenanceCounts(rows:readonly MaintenanceRow[]):MaintenanceCounts{
 const counts:MaintenanceCounts={'review-update':0,'at-or-after-fix':0,'not-affected-in-tracker':0,'unresolved':0};
 for(const row of rows)counts[row.state]++;
 return counts;
}
export function reviewMaintenanceBatch(snapshot:unknown,available:readonly SourceDeclaration[],selected:readonly number[],suite:string):SourceMaintenance[]{
 if(!record(snapshot)||!/^[a-z][a-z0-9-]{0,31}$/.test(suite))throw new Error('Choose a tracker and exact Debian suite codename.');
 if(!selected.length||selected.length>MAX_MAINTENANCE_SOURCES||new Set(selected).size!==selected.length||selected.some(i=>!Number.isInteger(i)||i<0||i>=available.length))throw new Error('Choose 1–100 distinct local source declarations.');
 const results:SourceMaintenance[]=[];let total=0;
 for(const i of [...selected].sort((a,b)=>a-b)){
  const source=available[i];let result:ReturnType<typeof reviewMaintenance>;
  try{result=reviewMaintenance(snapshot,source,suite);}
  catch(e){results.push({source,sourceListed:false,omitted:0,rows:[],error:e instanceof Error?e.message:'Source review failed.'});continue;}
  total+=result.rows.length;if(total>MAX_MAINTENANCE_ROWS)throw new Error('Selected sources exceed 50,000 CVE records in total. Review smaller groups.');
  results.push({source,...result});
 }
 return results;
}
export function maintenanceExport(results:readonly SourceMaintenance[],context:{suite:string;inventoryDigest:string;trackerDigest:string;trackerName:string;reviewedAt:string}):string{
 if(!/^[a-f0-9]{64}$/.test(context.inventoryDigest)||!/^[a-f0-9]{64}$/.test(context.trackerDigest))throw new Error('Missing source digest.');
 const text=JSON.stringify({schemaVersion:1,scope:'local-computer-only',...context,origin:'operator-confirmed',limitations:['Documentary comparison only; not vulnerability confirmation.','Unlisted sources, errors and empty results remain inconclusive.','Digests identify bytes, not source authenticity.'],sources:results.map(r=>({...r,counts:maintenanceCounts(r.rows)}))},null,2);
 if(new TextEncoder().encode(text).length>8*1024*1024)throw new Error('Export exceeds 8 MiB. Review smaller groups.');
 return text;
}
