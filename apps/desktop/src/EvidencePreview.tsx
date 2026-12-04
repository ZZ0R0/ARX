import {useEffect,useRef,useState} from 'react';
import {invoke} from '@tauri-apps/api/core';
import {previewEvidence,worksheetHistory} from './evidence-preview';
import type {Evidence} from './evidence-preview';
import {runtimeError} from './runtime';
export function EvidencePreview({workspaceId,record}:{workspaceId:string;record:Evidence}){
 const [preview,setPreview]=useState<ReturnType<typeof previewEvidence>|undefined>(undefined),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const serial=useRef(0),lock=useRef(false);
 useEffect(()=>()=>{serial.current++;},[]);
 const open=async()=>{if(lock.current)return;lock.current=true;const ticket=++serial.current;setBusy(true);setError('');try{
  const bytes=await invoke<number[]>('evidence_content',{workspaceId,id:record.id});
  const result=previewEvidence(bytes,record.size);if(ticket===serial.current)setPreview(result);
 }catch(e){if(ticket===serial.current)setError(runtimeError(e));}finally{lock.current=false;if(ticket===serial.current)setBusy(false);}};
 return <div className="artifact-source"><button type="button" className="quiet-action" disabled={busy} onClick={()=>{if(preview!==undefined){setPreview(undefined);setError('');}else void open();}}>{busy?'Verifying…':preview!==undefined?'Hide attachment':'Verify & view attachment'}</button>{error&&<p role="alert" className="error">{error}</p>}{preview!==undefined&&<><p className="subtle">Stored checksum verified by the native evidence reader. Content is user-provided, not authenticated. May contain confidential information.</p>{preview?<><pre className="artifact-content">{preview.text}</pre>{preview.truncated&&<p className="subtle">Preview limited to 65,536 characters. Original bytes are retained.</p>}</>:<p>Not a supported plain UTF-8 text attachment. Use the existing CLI export for original bytes.</p>}</>}</div>;
}
export function WorksheetHistory({workspaceId,hostId,id,packId,revision,refreshKey}:{workspaceId:string;hostId:string;id:string;packId:string;revision:string;refreshKey:number}){
 const [rows,setRows]=useState<Evidence[]|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState('');const serial=useRef(0);
 useEffect(()=>{serial.current++;setRows(null);setBusy(false);setError('');return()=>{serial.current++;};},[refreshKey]);
 const load=async()=>{const ticket=++serial.current;setBusy(true);setError('');setRows(null);try{const list=await invoke<Evidence[]>('evidence_list',{workspaceId});if(ticket===serial.current)setRows(list);}catch(e){if(ticket===serial.current)setError(runtimeError(e));}finally{if(ticket===serial.current)setBusy(false);}};
 const hits=rows?worksheetHistory(rows,id,packId,revision,hostId):[];
 return <details className="library-details"><summary>Prior condition worksheets</summary><p className="subtle">Only this reference, shard and selected host (or workspace-wide scope). Matches the existing documentary attachment convention; verify the text. Older revisions are not current conclusions.</p><button type="button" disabled={busy} onClick={()=>void load()}>{busy?'Loading…':rows?'Refresh worksheets':'Load worksheets'}</button>{error&&<p role="alert" className="error">{error}</p>}{rows&&!hits.length&&<p>No matching worksheets in this scope.</p>}{hits.map(({row,recorded,current})=><article className="record" key={row.id}><strong>{row.created_at} · {current?'Same publication revision':'Historical publication revision'}</strong><p className="digest">Source digest: {recorded}</p><EvidencePreview key={`${workspaceId}:${row.id}:${row.sha256}`} workspaceId={workspaceId} record={row}/></article>)}</details>;
}
