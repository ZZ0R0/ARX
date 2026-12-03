import {useRef,useState} from "react";
import {invoke} from "@tauri-apps/api/core";
import {runtimeError} from "./runtime";
import {CourseDocument} from "./CourseDocument";

type Entry={id:string;title:string;protocols:string[];condition:string;priority:number;reason:string;expected:string[];all_present:string[];any_missing:string[];mitre:string[];course_title:string;course_markdown:string;cheatsheet_markdown:string|null};
type Preview={id:string;revision:string;digest:string;entries:Entry[];warnings:string[]};
export function ReviewPackImport({disabled,onInstalled}:{disabled:boolean;onInstalled:()=>void|Promise<void>}){
 const [pending,setPending]=useState<{raw:string;preview:Preview}|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const lock=useRef(false);
 const run=async(fn:()=>Promise<void>)=>{if(lock.current||disabled)return;lock.current=true;setBusy(true);setError("");setNotice("");try{await fn();}catch(e){setError(runtimeError(e));}finally{lock.current=false;setBusy(false);}};
 const choose=(file:File)=>void run(async()=>{setPending(null);if(!file.size||file.size>1024*1024)throw new Error("Choose a nonempty JSON pack up to 1 MiB");const raw=await file.text();const preview=await invoke<Preview>("review_pack_preview",{raw});setPending({raw,preview});});
 return <div className="review-pack-import">
  <label>Choose local documentation pack<input type="file" accept=".json,application/json" disabled={disabled||busy} onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value="";if(f)choose(f);}}/></label>
  {error&&<p className="error" role="alert">{error}</p>}{notice&&<p className="notice" role="status">{notice}</p>}
  {pending&&<section className="pipe-detail"><h3>{pending.preview.id} · {pending.preview.revision}</h3><p>{pending.preview.entries.length} documentation rules. Review before installing. Content is local, untrusted text; no commands are executed.</p><p className="subtle digest">SHA-256: {pending.preview.digest}</p>{pending.preview.warnings.map((w,i)=><p key={i} className="pipe-warning">{w}</p>)}{pending.preview.entries.map(e=><details key={e.id}><summary>{e.title} · {e.protocols.join(", ")||"General"}</summary><p className="subtle">{e.id} · {e.condition} · Priority {e.priority}</p><p>{e.reason}</p>{e.all_present.length>0&&<p>Required metadata: {e.all_present.join(", ")}</p>}{e.any_missing.length>0&&<p>Any missing: {e.any_missing.join(", ")}</p>}<ul>{e.expected.map((item,i)=><li key={i}>{item}</li>)}</ul>{e.mitre.length>0&&<p>References: {e.mitre.join(", ")}</p>}<h4>{e.course_title}</h4><CourseDocument source={e.course_markdown}/>{e.cheatsheet_markdown&&<details><summary>Cheatsheet</summary><CourseDocument source={e.cheatsheet_markdown}/></details>}</details>)}<div className="intake-actions"><button disabled={disabled||busy} onClick={()=>setPending(null)}>Cancel</button><button className="primary" disabled={disabled||busy} onClick={()=>void run(async()=>{const name=await invoke<string>("review_pack_install_checked",{raw:pending.raw,digest:pending.preview.digest});setPending(null);setNotice(`Installed ${name}`);await onInstalled();})}>Install reviewed pack</button></div></section>}
 </div>;
}
