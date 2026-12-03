import {useEffect,useRef,useState} from "react";
import {invoke} from "@tauri-apps/api/core";
import {runtimeError} from "./runtime";

type Metadata={id:number;kind:string;created_at:string;bytes:number};
type Artifact=Metadata&{sha256:string;content:string};
type Page={entries:Metadata[];next_before:number|null};
export function ArtifactSource({workspaceId,id}:{workspaceId:string;id:number}){
 const [record,setRecord]=useState<Artifact|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const active=useRef(true),lock=useRef(false);
 useEffect(()=>{active.current=true;return()=>{active.current=false;};},[]);
 const run=async(fn:()=>Promise<void>)=>{if(lock.current)return;lock.current=true;setBusy(true);setError("");setNotice("");try{await fn();}catch(e){if(active.current)setError(runtimeError(e));}finally{lock.current=false;if(active.current)setBusy(false);}};
 return <div className="artifact-source">
 <button className="quiet-action" disabled={busy} onClick={()=>{if(record){setRecord(null);setNotice("");}else void run(async()=>{const r=await invoke<Artifact>("inventory_artifact",{workspaceId,id});if(active.current)setRecord(r);});}}>{busy?"Loading…":record?"Hide original input":"View original input"}</button>
 {error&&<p className="error" role="alert">{error}</p>}{notice&&<p role="status">{notice}</p>}
 {record&&<><p className="subtle">{record.kind} · {record.created_at} · {record.bytes.toLocaleString()} bytes. May include confidential or out-of-scope text from the original file.</p><p className="digest">SHA-256: {record.sha256}</p><pre className="artifact-content">{record.content.slice(0,65536)}</pre>{record.content.length>65536&&<p className="subtle">Preview limited to 65,536 characters. Copy includes the complete input.</p>}<button disabled={busy} onClick={()=>{if(window.confirm("Copy the complete original input to the system clipboard?"))void run(async()=>{await navigator.clipboard.writeText(record.content);if(active.current)setNotice("Original input copied.");});}}>Copy original input</button></>}
 </div>;
}
export function ArtifactReview({workspaceId,refreshKey}:{workspaceId:string;refreshKey:number}){
 const [entries,setEntries]=useState<Metadata[]>([]),[next,setNext]=useState<number|null>(null),[loaded,setLoaded]=useState(false),[selected,setSelected]=useState<number|null>(null),[error,setError]=useState(""),[notice,setNotice]=useState(""),[busy,setBusy]=useState(false);
 const active=useRef(true),lock=useRef(false),generation=useRef(0);
 useEffect(()=>{active.current=true;return()=>{active.current=false;};},[]);
 useEffect(()=>{generation.current++;setLoaded(false);setEntries([]);setNext(null);setSelected(null);},[refreshKey]);
 const run=async(fn:(ticket:number)=>Promise<void>)=>{if(lock.current)return;const ticket=generation.current;lock.current=true;setBusy(true);setError("");setNotice("");try{await fn(ticket);}catch(e){if(active.current&&generation.current===ticket)setError(runtimeError(e));}finally{lock.current=false;if(active.current)setBusy(false);}};
 const load=(before:number|null)=>void run(async ticket=>{const p=await invoke<Page>("inventory_artifacts",{workspaceId,before});if(!active.current||generation.current!==ticket)return;setEntries(old=>before===null?p.entries:[...old,...p.entries]);setNext(p.next_before);setLoaded(true);});
 return <details className="pipe-detail artifact-review"><summary>Import history & inventory exchange</summary><p className="subtle">Original inputs are retained separately from the current inventory. Export JSON contains only the latest endpoint metadata, not notes, credentials, history or evidence.</p>
 <div className="intake-actions"><button disabled={busy} onClick={()=>load(null)}>{busy?"Working…":loaded?"Refresh import history":"Load import history"}</button><button disabled={busy} onClick={()=>{if(window.confirm("Copy current inventory JSON to the system clipboard? It contains machine addresses and service metadata."))void run(async ticket=>{const d=await invoke<unknown>("inventory_export",{workspaceId});if(!active.current||generation.current!==ticket)return;await navigator.clipboard.writeText(JSON.stringify(d));if(active.current&&generation.current===ticket)setNotice("Current inventory JSON copied.");});}}>Copy inventory JSON</button></div>
 {error&&<p className="error" role="alert">{error}</p>}{notice&&<p role="status">{notice}</p>}{loaded&&!entries.length&&<p>No imported artifacts.</p>}
 {entries.map(e=><article className="fact-history-entry" key={e.id}><button className="quiet-action" onClick={()=>setSelected(old=>old===e.id?null:e.id)} aria-expanded={selected===e.id}>#{e.id} · {e.kind} · {e.bytes.toLocaleString()} bytes</button><small>{e.created_at}</small>{selected===e.id&&<ArtifactSource key={`${workspaceId}:${e.id}`} workspaceId={workspaceId} id={e.id}/>}</article>)}
 {next!==null&&<button disabled={busy} onClick={()=>load(next)}>Load older imports</button>}</details>;
}
