import {useEffect,useRef,useState} from 'react';
import {graphApi} from './graph-api';
import type {EntityRevision} from './graph-api';
import type {CalculatorRecord} from './evidence-calculations';
import {compareMetadataRevisions} from './metadata-revision';
import {runtimeError} from './runtime';
function RecordComparison({workspaceId,record}:{workspaceId:string;record:CalculatorRecord}){
 const [rows,setRows]=useState<EntityRevision[]|null>(null),[selected,setSelected]=useState(''),[confirmed,setConfirmed]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const active=useRef(true),lock=useRef(false);
 useEffect(()=>{active.current=true;return()=>{active.current=false;};},[]);
 const load=async()=>{
  if(lock.current)return;lock.current=true;setBusy(true);setError('');setRows(null);setSelected('');setConfirmed(false);
  try{const history=await graphApi.history(workspaceId,record.id);if(active.current)setRows(history.filter(r=>Number.isSafeInteger(r.revision)&&r.revision>=0&&r.revision<record.revision&&!r.archived&&['observed','confirmed'].includes(r.confidence)));}
  catch(e){if(active.current)setError(runtimeError(e));}finally{lock.current=false;if(active.current)setBusy(false);}
 };
 const earlier=rows?.find(r=>String(r.revision)===selected);
 const diff=earlier&&confirmed?compareMetadataRevisions(record.kind,earlier.notes,record.notes):[];
 return <div className="pipe-form"><small>Current record {record.id} · revision {record.revision} · {record.source}</small><button type="button" disabled={busy||record.revision===0} onClick={()=>void load()}>{busy?'Loading…':'Load earlier observed revisions'}</button>{record.revision===0&&<p>No earlier revision of this record.</p>}{error&&<p role="alert" className="pipe-warning">{error}</p>}{rows?.length===0&&<p>No earlier observed or confirmed revision.</p>}
 {rows&&rows.length>0&&<label>Earlier revision<select value={selected} onChange={e=>{setSelected(e.target.value);setConfirmed(false);}}><option value="">Choose a revision</option>{rows.map(r=><option key={r.revision} value={String(r.revision)}>{r.revision} · {r.recorded_at}</option>)}</select></label>}
 {earlier&&<><small>Earlier source: {earlier.provenance}</small><label><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/> I have checked that the two sources describe comparable measurements (same request, zone, certificate context or intended key role as applicable).</label></>}
 {diff.length>0&&<><p role="status">{diff.filter(x=>x.status==='different').length} different · {diff.filter(x=>x.status==='equal').length} equal · {diff.filter(x=>x.status==='unresolved').length} unresolved</p>{diff.map(row=><article className="fact-history-entry" key={row.label}><strong>{row.label} · {row.status}</strong><div style={{overflowWrap:'anywhere'}}>Earlier: {row.before??'Unresolved'}</div><div style={{overflowWrap:'anywhere'}}>Current: {row.after??'Unresolved'}</div></article>)}<p className="subtle">Equal summaries are not proof of identical systems. Different values are not proof of compromise. DNS serials are compared for equality only; use the serial calculator for ordering. Nothing is saved automatically.</p></>}
 </div>;
}
export function MetadataRevisionComparison({workspaceId,records}:{workspaceId:string;records:CalculatorRecord[]}){
 const [chosen,setChosen]=useState('');
 const record=records.length===1?records[0]:records.find(r=>r.id===chosen);
 if(!records.length)return null;
 return <details className="pipe-detail"><summary>Compare earlier metadata revision</summary><p className="subtle">Only historical revisions of the same typed record are available. Archived and hypothetical revisions are excluded.</p>{records.length>1&&<label>Current record<select value={chosen} onChange={e=>setChosen(e.target.value)}><option value="">Choose a record</option>{records.map(r=><option key={r.id} value={r.id}>{r.id} · revision {r.revision}</option>)}</select></label>}{record&&<RecordComparison key={JSON.stringify([workspaceId,record.id,record.revision])} workspaceId={workspaceId} record={record}/>}</details>;
}
