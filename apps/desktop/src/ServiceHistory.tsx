import {useEffect,useRef,useState} from "react";
import {invoke} from "@tauri-apps/api/core";
import type {Service} from "./workbench";
import {ArtifactSource} from "./ArtifactReview";
import {runtimeError} from "./runtime";

type Entry=Pick<Service,"name"|"product"|"version"|"state"|"source">&{id:number;created_at:string;artifact_id:number|null;artifact_kind:string|null;artifact_created_at:string|null};
type Page={entries:Entry[];next_before:number|null};
const fields=["name","product","version","state"] as const;
export function ServiceHistory({workspaceId,service}:{workspaceId:string;service:Service}){
 const [entries,setEntries]=useState<Entry[]>([]),[next,setNext]=useState<number|null>(null),[loaded,setLoaded]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const active=useRef(true),lock=useRef(false);
 useEffect(()=>{active.current=true;return()=>{active.current=false;};},[]);
 const load=async(before:number|null)=>{
  if(lock.current)return;lock.current=true;setBusy(true);setError("");
  try{const p=await invoke<Page>("service_history",{workspaceId,hostId:service.host_id,transport:service.transport,port:service.port,before});if(!active.current)return;setEntries(old=>before===null?p.entries:[...old,...p.entries]);setNext(p.next_before);setLoaded(true);}
  catch(e){if(active.current)setError(runtimeError(e));}finally{lock.current=false;if(active.current)setBusy(false);}
 };
 return <details className="pipe-detail"><summary>Observation history</summary><p className="subtle">Earlier fingerprints are retained. The most recent recorded observation is the current view; a change is not proof of compromise or a confirmed contradiction.</p><button disabled={busy} onClick={()=>void load(null)}>{busy?"Loading…":loaded?"Refresh history":"Load history"}</button>{error&&<p role="alert" className="error">{error}</p>}{loaded&&!entries.length&&<p>No recorded observations.</p>}{entries.map((e,i)=>{const older=entries[i+1];const changed=older?fields.filter(k=>e[k]!==older[k]):[];return <article key={e.id} className="fact-history-entry"><strong>{i===0?"Current observation":`Observation #${e.id}`}</strong><small>{e.created_at} · {e.source}</small><div>{e.name||"Unknown protocol"} · {e.product||"Unknown product"} · {e.version||"Unknown version"} · {e.state}</div>{changed.length>0&&<dl>{changed.map(k=><div key={k}><dt>{k}</dt><dd>{older?.[k]||"Unknown"} → {e[k]||"Unknown"}</dd></div>)}</dl>}{e.artifact_id!==null&&<small>Source artifact #{e.artifact_id} · {e.artifact_kind??"Unknown format"} · {e.artifact_created_at??"Unknown date"}</small>}{e.artifact_id!==null&&<ArtifactSource key={`${workspaceId}:${e.artifact_id}`} workspaceId={workspaceId} id={e.artifact_id}/>}</article>;})}{next!==null&&<button disabled={busy} onClick={()=>void load(next)}>Load older observations</button>}</details>;
}
