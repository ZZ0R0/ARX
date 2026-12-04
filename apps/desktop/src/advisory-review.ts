export type Advisory={id:string;title:string;description:string;source:string;remediation:string;revision:string};
export function parseAdvisories(raw:string):Advisory[]{
 if(new TextEncoder().encode(raw).length>2*1024*1024)throw new Error('Advisory bundle exceeds 2 MiB');
 const value:unknown=JSON.parse(raw);if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('Expected advisory bundle object');
 const bundle=value as Record<string,unknown>;if(Object.keys(bundle).some(k=>k!=="schema_version"&&k!=="advisories")||bundle.schema_version!==1||!Array.isArray(bundle.advisories)||bundle.advisories.length>2000)throw new Error('Unsupported or oversized advisory bundle');
 const ids=new Set<string>();const result:Advisory[]=[];
 for(const row of bundle.advisories){if(!row||typeof row!=='object'||Array.isArray(row))throw new Error('Invalid advisory row');
 const r=row as Record<string,unknown>;const limits={id:32,title:256,description:8192,source:2048,remediation:8192,revision:128};
 if(Object.keys(r).some(k=>!Object.prototype.hasOwnProperty.call(limits,k)))throw new Error('Unknown advisory field');
 for(const [k,max] of Object.entries(limits)){const x=r[k];if(typeof x!=='string'||!x.trim()||x.includes('\0')||new TextEncoder().encode(x).length>max)throw new Error('Invalid advisory '+k);}
 const id=r.id as string;if(!/^CVE-[0-9]{4}-[0-9]{4,19}$/.test(id)||ids.has(id))throw new Error('Invalid or duplicate CVE ID');ids.add(id);
 result.push({id,title:r.title as string,description:r.description as string,source:r.source as string,remediation:r.remediation as string,revision:r.revision as string});}
 return result.sort((a,b)=>a.id.localeCompare(b.id));
}
export function findAdvisory(rows:Advisory[],id:string):Advisory|undefined{return rows.find(r=>r.id===id.trim().toUpperCase());}
