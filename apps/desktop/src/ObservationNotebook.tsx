import {HttpObservationImport} from "./HttpObservationImport";
import {useMemo,useRef,useState} from "react";
import {invoke} from "@tauri-apps/api/core";
import type {Observation} from "./workbench";

export function ObservationNotebook({workspaceId,hostId,endpoint,observations,disabled,onSave}:{workspaceId:string;hostId:string;endpoint?:string;observations:Observation[];disabled:boolean;onSave:(fn:()=>Promise<void>)=>void}){
 const [source,setSource]=useState(""),[draft,setDraft]=useState(""),[query,setQuery]=useState(""),[page,setPage]=useState(0),[batch,setBatch]=useState(false);
 const fileGeneration=useRef(0);
 const [fileError,setFileError]=useState("");
 const readNotes=async(file:File)=>{const ticket=++fileGeneration.current;setFileError("");try{if(file.size>410000||!file.size)throw new Error("Choose a nonempty UTF-8 text file up to 410000 bytes");const text=new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer());if(text.includes("\0"))throw new Error("Binary content is not a note file");if(ticket!==fileGeneration.current)return;setDraft(text);setBatch(true);}catch(e){if(ticket===fileGeneration.current)setFileError(e instanceof Error?e.message:"Unable to read text file");}};
 const entries=useMemo(()=>(batch?draft.split(/\r?\n/):[draft]).map(x=>x.trim()).filter(Boolean),[draft,batch]);
 const fullSource=(endpoint?`Service ${endpoint} · `:"")+source.trim();
 const encoder=new TextEncoder();
 const valid=!!source.trim()&&encoder.encode(fullSource).length<=512&&entries.length>0&&entries.length<=100&&entries.every(x=>encoder.encode(x).length<=4096&&!x.includes("\0"))&&!source.includes("\0");
 const results=useMemo(()=>observations.filter(o=>o.host_id===hostId&&o.text.toLowerCase().includes(query.trim().toLowerCase())),[observations,hostId,query]);
 const currentPage=Math.min(page,Math.max(0,Math.ceil(results.length/20)-1));
 return <details className="pipe-detail"><summary>Observation notebook</summary><p className="subtle">Record manually reviewed notes in one transaction. Notes are not automatically promoted to structured facts.</p>
 {endpoint&&<HttpObservationImport disabled={disabled||!!draft} onReview={notes=>{fileGeneration.current++;setDraft(notes.join("\n"));setBatch(true);setFileError("");}}/>}
 <form className="pipe-form" onSubmit={e=>{e.preventDefault();if(!valid||disabled)return;onSave(async()=>{await invoke<number>("observe_batch",{workspaceId,hostId,source:fullSource,entries});setDraft("");setPage(0);});}}>
 <label>Load local UTF-8 notes (review before saving)<input type="file" accept=".txt,.md,text/plain,text/markdown" disabled={disabled||!!draft} onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value="";if(f)void readNotes(f);}}/></label>{fileError&&<p role="alert" className="pipe-warning">{fileError}</p>}
 <label>Common source<input value={source} maxLength={512} required disabled={disabled} onChange={e=>setSource(e.target.value)} placeholder="Document, manual review, or evidence reference"/></label>
 <label className="checkline"><input type="checkbox" checked={batch} disabled={disabled} onChange={e=>setBatch(e.target.checked)}/> One observation per line</label>
 <label>{batch?"Observations":"Observation"}<textarea rows={5} value={draft} maxLength={batch?410000:4096} disabled={disabled} onChange={e=>{fileGeneration.current++;setDraft(e.target.value);}} required/></label>
 <small>{entries.length} observations · max 100 · 4 KiB per observation</small><button disabled={disabled||!valid}>Save reviewed notes</button></form>
 <label>Search machine notes<input value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}} placeholder="Search observations"/></label>
 <p className="subtle">{results.length} matching notes</p>{results.slice(currentPage*20,currentPage*20+20).map(o=><article className="fact-history-entry" key={o.id}><small>#{o.id} · {o.created_at}</small><p style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{o.text}</p></article>)}
 {results.length>20&&<div className="intake-actions"><button disabled={currentPage===0} onClick={()=>setPage(currentPage-1)}>Previous</button><span>{currentPage+1}/{Math.ceil(results.length/20)}</span><button disabled={(currentPage+1)*20>=results.length} onClick={()=>setPage(currentPage+1)}>Next</button></div>}</details>;
}
