/** Generic local text-list inventory; never reads list contents or associates lists with targets. */
export type ListInventoryRow={relative_path:string;bytes:number};
export type ListInventory={files:ListInventoryRow[];truncated:boolean};
export function parseListInventory(raw:string):ListInventory{
 if(new TextEncoder().encode(raw).length>4*1024*1024)throw new Error('Inventory exceeds 4 MiB');
 const value:unknown=JSON.parse(raw);
 if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('Expected local inventory object');
 const r=value as Record<string,unknown>;
 if(r.schema_version!==1||typeof r.truncated!=='boolean'||!Array.isArray(r.files)||r.files.length>10000||Object.keys(r).some(k=>!['schema_version','truncated','files'].includes(k)))throw new Error('Unsupported inventory contract');
 const seen=new Set<string>(); const files:ListInventoryRow[]=[];
 for(const row of r.files){
  if(!row||typeof row!=='object'||Array.isArray(row))throw new Error('Invalid inventory row');
  const item=row as Record<string,unknown>,path=item.relative_path,bytes=item.bytes;
  if(typeof path!=='string'||path.length>4096||!path||/[\x00-\x1f\x7f\\]/.test(path)||path.split('/').some(s=>!s||s==='.'||s==='..')||! /\.(txt|lst|list|dic)$/i.test(path)||seen.has(path)||typeof bytes!=='number'||!Number.isSafeInteger(bytes)||bytes<0||typeof item.modified_ns!=='number'||!Number.isFinite(item.modified_ns)||item.modified_ns<0||Object.keys(item).some(k=>!['relative_path','bytes','modified_ns'].includes(k)))throw new Error('Invalid or duplicate list metadata');
  seen.add(path);files.push({relative_path:path,bytes});
 }
 return {files:files.sort((a,b)=>a.relative_path.localeCompare(b.relative_path)),truncated:r.truncated};
}
