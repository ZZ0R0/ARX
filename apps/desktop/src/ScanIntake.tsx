import {useState,useRef,useMemo} from "react";
import {invoke} from "@tauri-apps/api/core";
import type {Snapshot,Service,ImportSummary} from "./workbench";
import {runtimeError} from "./runtime";
import {ArtifactReview} from "./ArtifactReview";
import {compareScanService,endpointKey} from "./scan-delta";

type Format="xml"|"text"|"json"|"tsv";
type Preview={format:Format;revision:string;digest:string;service_count:number;hosts:{addresses:string[];host_id:string|null;services:(Omit<Service,"host_id"|"source">&{previous:Service|null})[]}[]};
const limit=8*1024*1024;
export function ScanIntake({snapshot,disabled,onImported,onRegister}:{snapshot:Snapshot;disabled:boolean;onImported:()=>Promise<void>;onRegister:()=>void}){
 const [format,setFormat]=useState<Format>("xml"),[raw,setRaw]=useState(""),[preview,setPreview]=useState<Preview|null>(null),[error,setError]=useState(""),[notice,setNotice]=useState(""),[busy,setBusy]=useState(false);
 const lock=useRef(false),w=snapshot.workspace.id;
 const invalidate=()=>{setPreview(null);setNotice("");setError("");};
 const update=(s:string)=>{setRaw(s);invalidate();};
 const run=async(fn:()=>Promise<void>)=>{if(lock.current||disabled)return;lock.current=true;setBusy(true);setError("");try{await fn();}catch(e){setError(runtimeError(e));}finally{lock.current=false;setBusy(false);}};
 const validate=()=>{if(!raw.trim()||new TextEncoder().encode(raw).length>limit)throw new Error("Provide a nonempty scan up to 8 MiB.");};
 const matched=preview?.hosts.filter(h=>h.host_id!==null)??[];
 const delta=useMemo(()=>{
  const counts={new:0,changed:0,unchanged:0,skipped:0};const duplicates=new Set<string>(),seen=new Set<string>();
  const hosts=preview?.hosts.map(h=>h.services.map(s=>{
   const key=h.host_id?endpointKey(h.host_id,s.transport,s.port):null;
   if(key){if(seen.has(key))duplicates.add(key);seen.add(key);}
   const d=compareScanService(s,s.previous??undefined,key!==null);counts[d.kind]++;return {...d,key};
  }))??[];
  return {counts,hosts,duplicates};
 },[preview]);
 const blocked=busy||disabled;
 return <div className="intake-panel"><div className="intake-header"><div><h3>Import recorded scan</h3><p>Preview the native parser output, then commit it to the assessment.</p></div><select aria-label="Scan format" value={format} disabled={blocked} onChange={e=>{setFormat(e.target.value as Format);invalidate();}}><option value="xml">Nmap XML (recommended)</option><option value="text">Nmap normal output</option><option value="json">ARX inventory JSON</option><option value="tsv">ARX inventory TSV</option></select></div>
 <label>Scan file<input type="file" accept=".xml,.txt,.nmap,.json,.tsv,text/plain,text/xml,application/xml,application/json,text/tab-separated-values" disabled={blocked} onChange={e=>{const f=e.currentTarget.files?.[0];if(!f)return;void run(async()=>{if(f.size>limit)throw new Error("File exceeds 8 MiB");const body=await f.text();setFormat(/^\s*(?:<\?xml|<!DOCTYPE nmaprun|<nmaprun)/.test(body)?"xml":/^\s*\{/.test(body)?"json":body.startsWith("address\ttransport\t")?"tsv":"text");update(body);});}}/></label>
 <textarea aria-label="Scan content" placeholder={format==="xml"?"Paste Nmap XML output here…":format==="text"?"Paste normal Nmap output including Nmap scan report for … and PORT STATE SERVICE …":format==="json"?"Paste ARX inventory JSON (schema_version: 1)":"Paste TSV with address, transport, port, state, name, product, version header"} rows={5} value={raw} disabled={blocked} onChange={e=>update(e.target.value)}/>
 <div className="intake-actions"><button disabled={blocked||!raw.trim()} onClick={()=>void run(async()=>{validate();setPreview(await invoke<Preview>("preview_scan",{workspaceId:w,raw,format}));})}>Preview parsed hosts</button>{preview&&<button className="primary" disabled={blocked||!matched.length} onClick={()=>void run(async()=>{validate();const r=await invoke<ImportSummary>("import_scan_checked",{workspaceId:w,raw,format,revision:preview.revision,digest:preview.digest});setNotice(`${r.imported_services} service observations stored · artifact #${r.artifact_id} · ${r.skipped_hosts} skipped`);setPreview(null);setRaw("");await onImported();})}>Import matched hosts</button>}<button disabled={blocked} onClick={onRegister}>Register machine</button></div>
 {error&&<div className="error" role="alert">{error}</div>}{notice&&<div className="notice" role="status">{notice}</div>}
 {preview&&<section className="intake-preview"><p>{matched.length} matched / {preview.hosts.length} report blocks · {preview.service_count} endpoints. Only unambiguous registered addresses will be imported.</p><div className="scan-delta" aria-label="Import comparison"><span>{delta.counts.new} new</span><span>{delta.counts.changed} changed</span><span>{delta.counts.unchanged} unchanged</span><span>{delta.counts.skipped} skipped</span></div><p className="subtle">The import checks the preview revision before writing. Compared with the same database snapshot used for the preview. Missing endpoints are not marked closed. All matched observations, including unchanged ones, are retained in history.</p>{delta.duplicates.size>0&&<p className="pipe-warning">{delta.duplicates.size} matched endpoints occur more than once in this input. Each observation will be stored in import order; the latest one becomes current.</p>}{format==="text"&&<p className="subtle">The free-form VERSION column is retained as a raw product/banner string; the exact version remains unknown. XML provides richer fingerprint data.</p>}{preview.hosts.slice(0,100).map((h,i)=><details key={i} open={i<3}><summary>{h.addresses.join(", ")||"No literal IP"} · {h.host_id?"Matched":"Skipped"} · {h.services.length} endpoints</summary>{h.services.slice(0,100).map((s,j)=><div key={j}><div className="intake-row"><code>{s.port}/{s.transport}</code><span>{s.state}</span><strong>{s.name||"Unknown"}</strong><span>{s.product} {s.version}</span></div><div className="scan-delta"><span>{delta.hosts[i]?.[j]?.kind}</span>{delta.hosts[i]?.[j]?.changes.map(c=><span key={c.field}>{c.field}: {c.previous||"Unknown"} → {c.incoming||"Unknown"}</span>)}</div></div>)}{h.services.length>100&&<small>Showing the first 100 endpoints; all parsed endpoints are included in the import.</small>}</details>)}{preview.hosts.length>100&&<small>Showing the first 100 report blocks.</small>}</section>}
 <ArtifactReview key={w} workspaceId={w} refreshKey={snapshot.events[0]?.id??0}/>
 </div>;
}
