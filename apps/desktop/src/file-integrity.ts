// Offline integrity comparison. No paths, directory discovery or file writes.
export const MAX_FILES=128;
export const MAX_MANIFEST_BYTES=128*1024;
export const MAX_FILE_BYTES=16*1024*1024;
export const MAX_BATCH_BYTES=64*1024*1024;
export type FileDeclaration={name:string;size:number;sha256:string};
export type IntegrityManifest={schema_version:1;id:string;revision:string;files:FileDeclaration[]};
export type IntegrityStatus='match'|'different'|'not-supplied'|'unlisted';
export type IntegrityRow={name:string;status:IntegrityStatus;expected:FileDeclaration|null;observed:FileDeclaration|null;reason:string};
const fail=(s:string):never=>{throw new Error(s);};
const object=(v:unknown):Record<string,unknown>=>{
 if(!v||typeof v!=='object'||Array.isArray(v))return fail('Expected JSON object');return v as Record<string,unknown>;
};
const keys=(v:Record<string,unknown>,allowed:string[])=>{if(Object.keys(v).some(k=>!allowed.includes(k)))fail('Unknown manifest field');};
const identifier=(v:unknown):v is string=>typeof v==='string'&&v.trim()===v&&/^[A-Za-z0-9][A-Za-z0-9._-]{0,95}$/.test(v)&&v!=='.'&&v!=='..';
const digest=(v:unknown):v is string=>typeof v==='string'&&v.length===64&&/^[a-f0-9]{64}$/.test(v);
function declarations(items:unknown):FileDeclaration[]{
 if(!Array.isArray(items)||items.length<1||items.length>MAX_FILES)return fail('Expected 1–128 file declarations');
 const seen=new Set<string>();return items.map(value=>{const r=object(value);keys(r,['name','size','sha256']);
 const {name,size,sha256}=r;
 if(!identifier(name)||typeof size!=='number'||!Number.isSafeInteger(size)||size<0||size>MAX_FILE_BYTES||!digest(sha256))return fail('Invalid file name, size or SHA-256');
 if(seen.has(name))return fail('Duplicate file name: '+name);seen.add(name);return {name,size,sha256};});
}
export function readIntegrityManifest(raw:string):IntegrityManifest{
 if(!raw||new TextEncoder().encode(raw).length>MAX_MANIFEST_BYTES)return fail('Manifest exceeds 128 KiB or is empty');
 const r=object(JSON.parse(raw));keys(r,['schema_version','id','revision','files']);
 if(r.schema_version!==1||!identifier(r.id)||!identifier(r.revision))return fail('Unsupported manifest identity or schema');
 return {schema_version:1,id:r.id,revision:r.revision,files:declarations(r.files)};
}
export function validateSelection(files:readonly {name:string;size:number}[]):void{
 if(!files.length||files.length>MAX_FILES)fail('Select 1–128 files');
 const seen=new Set<string>();let total=0;
 for(const f of files){if(!identifier(f.name)||!Number.isSafeInteger(f.size)||f.size<0||f.size>MAX_FILE_BYTES)fail('Use simple ASCII file names and files up to 16 MiB');
 if(seen.has(f.name))fail('Duplicate selected name: '+f.name);seen.add(f.name);total+=f.size;if(total>MAX_BATCH_BYTES)fail('Selection exceeds 64 MiB');}
}
export async function hashIntegrityBytes(bytes:ArrayBuffer):Promise<string>{return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(b=>b.toString(16).padStart(2,'0')).join('');}
export function compareIntegrity(manifest:IntegrityManifest,observations:FileDeclaration[]):IntegrityRow[]{
 const expected=declarations(manifest.files),observed=declarations(observations);validateSelection(observed);
 const a=new Map(expected.map(x=>[x.name,x])),b=new Map(observed.map(x=>[x.name,x]));
 return [...new Set([...a.keys(),...b.keys()])].sort().map(name=>{const e=a.get(name)??null,o=b.get(name)??null;
 const status:IntegrityStatus=!e?'unlisted':!o?'not-supplied':e.sha256===o.sha256&&e.size===o.size?'match':'different';
 const reason=status==='match'?'Equal byte length and SHA-256':status==='different'?e!.size!==o!.size&&e!.sha256!==o!.sha256?'Length and digest differ':e!.size!==o!.size?'Length differs':'Digest differs':status==='not-supplied'?'No selected file with this exact name; absence on disk is not established':'Selected file has no reference entry';
 return {name,status,expected:e,observed:o,reason};});
}
export function integritySummary(manifest:IntegrityManifest,observed:FileDeclaration[],manifestDigest:string,scope:string):string{
 if(!digest(manifestDigest)||!scope.trim()||scope.length>512||scope.includes('\0'))return fail('Supply a source digest and reviewed scope');
 const rows=compareIntegrity(manifest,observed);
 return JSON.stringify({schema_version:1,kind:'file-integrity-review',manifest_id:manifest.id,manifest_revision:manifest.revision,manifest_sha256:manifestDigest,scope:scope.trim(),rows,limitations:'Explicitly selected local bytes only. No path, filesystem existence, ownership, authenticity, signature, origin or maliciousness determination.'},null,2);
}
