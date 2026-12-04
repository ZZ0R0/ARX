import {useEffect,useRef,useState} from "react";
import {invoke} from "@tauri-apps/api/core";
import {runtimeError} from "./runtime";
import {CourseDocument} from "./CourseDocument";

type Entry={id:string;title:string;protocols:string[];condition:string;priority:number;reason:string;expected:string[];all_present:string[];any_missing:string[];metadata_evidence?:string|null;metadata_missing?:string|null;command?:string|null;mitre:string[];course_title:string;course_markdown:string;cheatsheet_markdown:string|null};
type PackFile={filename:string;id:string|null;revision:string|null;digest:string|null;rule_count:number;enabled:boolean;manageable:boolean;issue:string|null};
type PackFiles={schema_version:1;files:PackFile[];warnings:string[]};
type Preview={id:string;revision:string;digest:string;entries:Entry[];warnings:string[]};
export function ReviewPackImport({disabled,onInstalled}:{disabled:boolean;onInstalled:()=>void|Promise<void>}){
 const [pending,setPending]=useState<{raw:string;preview:Preview}|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const [files,setFiles]=useState<PackFiles|null>(null),[confirm,setConfirm]=useState<PackFile|null>(null),[listError,setListError]=useState("");
 const lock=useRef(false),generation=useRef(0);
 const refresh=async()=>{const ticket=++generation.current;setListError("");try{const result=await invoke<PackFiles>("review_pack_files");if(result.schema_version!==1||!Array.isArray(result.files)||!Array.isArray(result.warnings))throw new Error("Unsupported pack list");if(ticket===generation.current)setFiles(result);}catch(e){if(ticket===generation.current)setListError(runtimeError(e));}};
 useEffect(()=>{void refresh();return()=>{generation.current++;};},[]);
 const run=async(fn:()=>Promise<void>)=>{if(lock.current||disabled)return;lock.current=true;setBusy(true);setError("");setNotice("");try{await fn();}catch(e){setError(runtimeError(e));}finally{lock.current=false;setBusy(false);}};
 const choose=(file:File)=>void run(async()=>{setPending(null);setConfirm(null);if(!file.size||file.size>1024*1024)throw new Error("Choose a nonempty JSON pack up to 1 MiB");const raw=await file.text();const preview=await invoke<Preview>("review_pack_preview",{raw});setPending({raw,preview});});
 return <div className="review-pack-import">
  <div className="pack-list-heading"><strong>Installed local packs</strong><button className="quiet-action" disabled={disabled||busy} onClick={()=>void refresh()}>Refresh</button></div>
  {listError&&<p className="error" role="alert">{listError}</p>}
  {!files&&!listError&&<p className="subtle">Loading local packs…</p>}
  {files&&files.files.length===0&&<p className="subtle">No local packs installed. Bundled courses remain available.</p>}
  {files?.files.map(f=><div className="pack-file" key={f.filename}><div><strong>{f.id??f.filename}</strong><p className="subtle">{f.revision??"Invalid manifest"} · {f.rule_count} rules · {f.enabled?"Enabled file":"Disabled"}</p>{f.issue&&<p className="pipe-warning">{f.issue}</p>}</div>{f.manageable&&f.id&&f.digest&&<button disabled={disabled||busy} onClick={()=>{setConfirm(f);setPending(null);}}>{f.enabled?"Disable":"Enable"}</button>}</div>)}
  {files?.warnings.map((w,i)=><p key={i} className="pipe-warning">{w}</p>)}
  {confirm&&<section className="pipe-detail"><h3>{confirm.enabled?"Disable":"Enable"} {confirm.id}?</h3><p>{confirm.enabled?"Its courses and new recommendations will be hidden. Existing investigation records are retained.":"The pack is checked against the active registry before activation."}</p><div className="intake-actions"><button disabled={busy} onClick={()=>setConfirm(null)}>Cancel</button><button className="primary" disabled={busy||disabled} onClick={()=>void run(async()=>{await invoke("review_pack_set_enabled",{packId:confirm.id,digest:confirm.digest,enabled:!confirm.enabled});setConfirm(null);setNotice(confirm.enabled?"Pack disabled":"Pack enabled");await refresh();await onInstalled();})}>Confirm</button></div></section>}
  {error&&<p className="error" role="alert">{error}</p>}{notice&&<p className="notice" role="status">{notice}</p>}
  <details className="library-details"><summary>Install another pack</summary>
  <label>Choose local documentation pack<input type="file" accept=".json,application/json" disabled={disabled||busy} onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value="";if(f)choose(f);}}/></label>
  {pending&&<section className="pipe-detail"><h3>{pending.preview.id} · {pending.preview.revision}</h3><p>{pending.preview.entries.length} documentation rules. Review before installing. Content is local, untrusted text; no commands are executed.</p><p className="subtle digest">SHA-256: {pending.preview.digest}</p>{pending.preview.warnings.map((w,i)=><p key={i} className="pipe-warning">{w}</p>)}{pending.preview.entries.map(e=><details key={e.id}><summary>{e.title} · {e.protocols.join(", ")||"General"}</summary><p className="subtle">{e.id} · {e.condition} · Priority {e.priority}</p><p>{e.reason}</p>{e.all_present.length>0&&<p>Required metadata: {e.all_present.join(", ")}</p>}{e.any_missing.length>0&&<p>Any missing: {e.any_missing.join(", ")}</p>}{e.metadata_evidence&&<p>Required endpoint record: {e.metadata_evidence}</p>}{e.metadata_missing&&<p>Missing endpoint record: {e.metadata_missing}</p>}{e.command&&<p>Approved diagnostic reference: <code>{e.command}</code> (manual copy only)</p>}<ul>{e.expected.map((item,i)=><li key={i}>{item}</li>)}</ul>{e.mitre.length>0&&<p>References: {e.mitre.join(", ")}</p>}<h4>{e.course_title}</h4><CourseDocument source={e.course_markdown}/>{e.cheatsheet_markdown&&<details><summary>Cheatsheet</summary><CourseDocument source={e.cheatsheet_markdown}/></details>}</details>)}<div className="intake-actions"><button disabled={disabled||busy} onClick={()=>setPending(null)}>Cancel</button><button className="primary" disabled={disabled||busy} onClick={()=>void run(async()=>{const name=await invoke<string>("review_pack_install_checked",{raw:pending.raw,digest:pending.preview.digest});setPending(null);setNotice(`Installed ${name}`);await refresh();await onInstalled();})}>Install reviewed pack</button></div></section>}
  </details>
 </div>;
}
