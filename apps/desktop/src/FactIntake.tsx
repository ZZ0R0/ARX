import type {HttpCollector} from "./http-collector";
import type {MetadataFormat} from "./metadata-facts";
import {MetadataIntake} from "./MetadataIntake";
import {useRef,useState} from "react";
import {invoke} from "@tauri-apps/api/core";
import {runtimeError} from "./runtime";

type FactRow={line:number;fact:{kind:string;label:string;confidence:string;notes:string};status:"new"|"duplicate"|"conflict";existing_ids:string[]};
type Preview={schema_version:1;expected_event:number;rows:FactRow[];new_count:number;duplicates:number;conflicts:number;inserted:number};
const example="application\tExample portal\tobserved\tOwner documented\nconfiguration\tTransport policy\tconfirmed\tTLS required\n";
export function FactIntake({workspaceId,hostId,endpoint,revision,disabled,onSave,initialFormat,httpCollector}:{workspaceId:string;hostId:string;endpoint?:string;revision:number;disabled:boolean;onSave:(fn:()=>Promise<void>)=>void;initialFormat?:MetadataFormat;httpCollector?:HttpCollector}){
 const [raw,setRaw]=useState(""),[source,setSource]=useState(""),[preview,setPreview]=useState<Preview|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const [metadataKind,setMetadataKind]=useState<MetadataFormat|null>(null);
 const request=useRef(0);
 const prefix=endpoint?`Service ${endpoint} · `:"";
 const fullSource=prefix+source.trim();
 const clear=()=>{request.current++;setPreview(null);setBusy(false);setError("");setNotice("");};
 const valid=!!source.trim()&&!!raw.trim()&&!raw.includes("\0")&&new TextEncoder().encode(raw).length<=256*1024&&new TextEncoder().encode(fullSource).length<=2048;
 const stale=preview!==null&&preview.expected_event!==revision;
 const inspect=async()=>{if(!valid||disabled||busy)return;const id=++request.current;setBusy(true);setError("");setNotice("");setPreview(null);try{const p=await invoke<Preview>("preview_fact_batch",{workspaceId,hostId,endpoint:endpoint??null,metadataKind,source:fullSource,raw});if(id===request.current){if(p.schema_version!==1||!Array.isArray(p.rows))throw new Error("Unsupported fact intake contract");setPreview(p);}}catch(e){if(id===request.current)setError(runtimeError(e));}finally{if(id===request.current)setBusy(false);}};
 const read=async(file:File)=>{clear();const id=request.current;setBusy(true);try{if(!file.size||file.size>256*1024)throw new Error("Choose a nonempty TSV file up to 256 KiB");const text=new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer());if(text.includes("\0"))throw new Error("NUL in fact file");if(id===request.current)setRaw(text);}catch(e){if(id===request.current)setError(runtimeError(e));}finally{if(id===request.current)setBusy(false);}};
 const save=()=>{if(!preview||preview.conflicts||!preview.new_count||stale||disabled||busy)return;const expectedEvent=preview.expected_event;onSave(async()=>{try{const result=await invoke<Preview>("import_fact_batch",{workspaceId,hostId,endpoint:endpoint??null,metadataKind,source:fullSource,raw,expectedEvent});setRaw("");setMetadataKind(null);setPreview(null);setNotice(`${result.inserted} facts recorded; ${result.duplicates} exact repetitions skipped.`);}catch(e){setPreview(null);throw e;}});};
 return <details className="pipe-detail" open={initialFormat?true:undefined}><summary>Import structured discoveries</summary><p className="subtle">Review a local TSV file or paste descriptive facts for the selected machine or endpoint. Same labels on different endpoints are independent. Nothing is saved until confirmation. Sessions and permissions use their own recording forms.</p>
 {endpoint&&<MetadataIntake httpCollector={httpCollector} initialFormat={initialFormat} endpoint={endpoint} disabled={disabled||busy||!!raw} onFacts={(tsv,kind,hint)=>{clear();setMetadataKind(kind);setRaw(tsv);if(hint&&!source.trim())setSource(hint);}}/>}
 <div className="pipe-form"><label>Common provenance<input value={source} disabled={disabled||busy} onChange={e=>{clear();setSource(e.target.value);}} maxLength={1024} placeholder="Document or reviewed observation"/></label>
 <label>Local TSV file<input type="file" accept=".tsv,.txt,text/plain,text/tab-separated-values" disabled={disabled||busy||!!raw} onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value="";if(f)void read(f);}}/></label>
 <label>Rows (kind, label, confidence, notes — tab-separated)<textarea rows={5} value={raw} disabled={disabled||busy} onChange={e=>{clear();setMetadataKind(null);setRaw(e.target.value);}} spellCheck={false} placeholder={example}/></label>
 {metadataKind&&<p className="subtle">Typed adapter draft: {metadataKind}. Editing the TSV converts it to a generic fact; prepare the adapter again to retain its type.</p>}<small>Maximum 100 rows; no header. Confidence: observed, confirmed, hypothesis. Empty notes still require a fourth column.</small><button type="button" className="quiet-action" disabled={disabled||busy||!!raw} onClick={()=>{clear();setRaw(example);}}>Load example text</button>
 <button type="button" disabled={!valid||busy||disabled} onClick={()=>void inspect()}>{busy?"Reading…":"Preview facts"}</button></div>
 {error&&<p role="alert" className="pipe-warning">{error}</p>}{notice&&<p role="status">{notice}</p>}
 {preview&&<div className="fact-batch-preview"><p>{preview.new_count} new · {preview.duplicates} exact repetitions · {preview.conflicts} conflicts</p>{stale&&<p className="pipe-warning">Assessment changed. Preview again before saving.</p>}{preview.conflicts>0&&<p className="pipe-warning">Conflicting kind/label pairs must be reviewed in the existing fact inspector or removed from this batch. No partial import.</p>}
 <div className="fact-batch-rows">{preview.rows.map(r=><article className="fact-history-entry" key={r.line}><small>Line {r.line} · {r.status} · {r.fact.confidence}</small><strong>{r.fact.kind}: {r.fact.label}</strong>{r.fact.notes&&<p>{r.fact.notes}</p>}{r.existing_ids.length>0&&<small>Existing records: {r.existing_ids.join(", ")}</small>}</article>)}</div>
 <button type="button" className="primary" disabled={disabled||busy||stale||!!preview.conflicts||!preview.new_count} onClick={save}>Record {preview.new_count} reviewed facts</button></div>}</details>;
}
