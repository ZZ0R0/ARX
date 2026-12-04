/** Read-only evidence presentation; native evidence_content verifies stored SHA-256. */
export type Evidence={id:string;host_id:string|null;investigation_id:number|null;name:string;note:string;sha256:string;size:number;created_at:string};
export const MAX_EVIDENCE_BYTES=4*1024*1024;
export const MAX_PREVIEW_CHARS=65536;
export function previewEvidence(raw:unknown,expectedSize:number):{text:string;truncated:boolean}|null{
 if(!Number.isSafeInteger(expectedSize)||expectedSize<1||expectedSize>MAX_EVIDENCE_BYTES||!Array.isArray(raw)||raw.length!==expectedSize||raw.some(b=>!Number.isInteger(b)||b<0||b>255))throw new Error('Invalid evidence byte response');
 let text:string;
 try{text=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(raw));}catch{return null;}
 // Do not display binary or terminal control sequences as text.
 if(!text.trim()||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/.test(text))return null;
 const limit=MAX_PREVIEW_CHARS;
 const end=text.length>limit&&/[\ud800-\udbff]/.test(text[limit-1])?limit-1:limit;
 return {text:text.slice(0,end),truncated:text.length>end};
}
export function worksheetHistory(rows:readonly Evidence[],id:string,packId:string,revision:string,hostId:string){
 // Historical WB42/43 attachments use this documentary convention. It is not a trusted type tag.
 if(!/^CVE-\d{4}-\d{4,19}$/.test(id)||!/^nvd-cve-[a-z0-9][a-z0-9-]{0,47}$/.test(packId)||!/^[a-f0-9]{64}$/.test(revision))return [];
 const prefix=`Manual publication condition review. Pack ${packId}, revision `;
 const suffix='. Not an applicability finding.';
 return rows.flatMap(row=>{
  if(row.host_id!==(hostId||null)||row.name!==`${id}-condition-review.txt`||!row.note.startsWith(prefix)||!row.note.endsWith(suffix))return [];
  const recorded=row.note.slice(prefix.length,-suffix.length);
  if(!/^[a-f0-9]{64}$/.test(recorded))return [];
  return [{row,recorded,current:recorded===revision}];
 });
}
