/** Offline summary of one already-collected HTTP response header block.
 * Never sends requests, parses bodies, or copies arbitrary header values. */
const flags = [
 ["strict-transport-security", "Strict-Transport-Security"],
 ["content-security-policy", "Content-Security-Policy"],
 ["x-content-type-options", "X-Content-Type-Options"],
 ["referrer-policy", "Referrer-Policy"],
 ["cache-control", "Cache-Control"],
] as const;
export function summarizeHttpResponse(raw:string):string[] {
 if(!raw.trim() || new TextEncoder().encode(raw).length>65536 || raw.includes("\0")) throw new Error("Provide a nonempty header block up to 64 KiB without NUL.");
 const lines=raw.replace(/\r\n/g,"\n").split("\n");
 const first=lines.shift()?.trim()??"";
 const status=/^HTTP\/(1\.0|1\.1|2(?:\.0)?|3(?:\.0)?)\s+([1-5][0-9]{2})(?:\s+[^\r\n]*)?$/.exec(first);
 if(!status)throw new Error("Expected a single HTTP response status line followed by headers.");
 const map=new Map<string,string[]>();
 let ended=false;
 for(const line of lines){
   if(!line){ended=true;continue;}
   if(ended)throw new Error("Multiple response blocks or a body are not supported. Select exactly one header block.");
   if(line.length>8192||line.includes("\r")||/^[ \t]/.test(line))throw new Error("Unsupported header line or folded header.");
   const match=/^([!#$%&'*+.^_`|~0-9A-Za-z-]+):[ \t]*(.*)$/.exec(line);
   if(!match)throw new Error("Malformed HTTP header line.");
   const key=match[1].toLowerCase();
   if(!flags.some(([name])=>name===key)&&key!=="content-type"&&key!=="content-length")continue;
   const value=match[2].trim();
   const existing=map.get(key)??[];existing.push(value);map.set(key,existing);
 }
 const notes=[`HTTP response observed: HTTP/${status[1]} status ${status[2]}.`];
 const contentType=map.get("content-type");
 if(contentType){
   const type=contentType.length===1?/^([a-z0-9!#$&^_.+-]{1,64}\/[a-z0-9!#$&^_.+-]{1,64})(?:\s*;.*)?$/i.exec(contentType[0]):null;
   notes.push(type?`HTTP media type reported: ${type[1].toLowerCase()} (parameters omitted).`:"HTTP media type header present; value ambiguous or unsupported.");
 }
 const length=map.get("content-length");
 if(length){const value=length.length===1&&/^\d{1,15}$/.test(length[0])?length[0]:null;notes.push(value!==null?`HTTP Content-Length reported: ${value} bytes (not a measured body size).`:"HTTP Content-Length present; value ambiguous or unsupported.");}
 for(const [name,label] of flags){notes.push(`HTTP ${label}: ${map.has(name)?"present":"not present"} in this response; effectiveness not assessed.`);}
 return notes;
}
