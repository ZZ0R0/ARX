import {useEffect,useRef,useState} from "react";
import {graphApi} from "./graph-api";
import type {EntityRevision,GraphEntity} from "./graph-api";
import {runtimeError} from "./runtime";
export function EntityHistory({workspaceId,entity}:{workspaceId:string;entity:GraphEntity}){
 const [rows,setRows]=useState<EntityRevision[]|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(""),[limit,setLimit]=useState(10);
 const alive=useRef(true),lock=useRef(false);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
 const load=async()=>{if(lock.current)return;lock.current=true;setBusy(true);setError("");try{const result=await graphApi.history(workspaceId,entity.id);if(alive.current){setRows(result);setLimit(10);}}catch(e){if(alive.current)setError(runtimeError(e));}finally{lock.current=false;if(alive.current)setBusy(false);}};
 return <details className="pipe-detail"><summary>Revision history · {entity.revision}</summary><p className="subtle">Earlier labels, confidence and provenance are preserved. These records are historical, not current facts.</p><button disabled={busy} onClick={()=>void load()}>{busy?"Loading…":rows?"Refresh history":"Load history"}</button>{error&&<p role="alert" className="pipe-warning">{error}</p>}{rows?.length===0&&<p>No earlier revisions.</p>}{rows?.slice(0,limit).map(r=><article className="fact-history-entry" key={r.revision}><small>Revision {r.revision} · {r.recorded_at}</small><strong>{r.label}</strong><div>{r.confidence}{r.archived?" · Archived":""}</div><p style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{r.notes}</p><small>Source: {r.provenance}</small></article>)}{rows&&limit<rows.length&&<button onClick={()=>setLimit(n=>n+10)}>Show older revisions</button>}</details>;
}
