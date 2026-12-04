import {useState} from "react";
import {summarizeHttpResponse} from "./http-observation";
const example="HTTP/1.1 200 OK\nContent-Type: text/plain; charset=utf-8\nContent-Length: 12\nCache-Control: no-store\n\n";
export function HttpObservationImport({disabled,onReview}:{disabled:boolean;onReview:(notes:string[])=>void}){
 const [raw,setRaw]=useState(""),[error,setError]=useState("");
 const parse=()=>{try{const notes=summarizeHttpResponse(raw);onReview(notes);setRaw("");setError("");}catch(e){setError(e instanceof Error?e.message:"Unable to summarize response");}};
 return <details className="pipe-detail"><summary>Summarize collected HTTP headers</summary><p className="subtle">Paste one response header block, not a request or body. Only selected metadata is retained in the draft; cookies, authorization headers and other arbitrary values are omitted. No network request is made.</p><label>Response headers<textarea rows={5} value={raw} maxLength={65536} disabled={disabled} onChange={e=>{setRaw(e.target.value);setError("");}} spellCheck={false} placeholder={example}/></label><div className="intake-actions"><button type="button" className="quiet-action" disabled={disabled||!!raw} onClick={()=>setRaw(example)}>Load synthetic example</button><button type="button" disabled={disabled||!raw.trim()} onClick={parse}>Prepare reviewed notes</button></div>{error&&<p role="alert" className="pipe-warning">{error}</p>}</details>;
}
