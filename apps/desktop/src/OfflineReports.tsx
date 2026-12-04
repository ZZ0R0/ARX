import {InventoryComparison} from "./InventoryComparison";
import {useEffect,useRef,useState} from 'react';
import {invoke} from '@tauri-apps/api/core';
import {MAX_REPORT_BYTES,readOfflineReport,filterReport,reportSummary} from './offline-report';
import type {OfflineReport} from './offline-report';
import {runtimeError} from './runtime';

type Loaded={report:OfflineReport;digest:string;filename:string};
export type ReviewedReportAttachment={name:string;note:string;content:number[]};
export function OfflineReports({workspaceId,onChanged,disabled=false,scopeLabel,onAttach}:{workspaceId:string;onChanged:()=>Promise<void>;disabled?:boolean;scopeLabel?:string;onAttach?:(attachment:ReviewedReportAttachment)=>Promise<void>}){
 const [loaded,setLoaded]=useState<Loaded|null>(null),[query,setQuery]=useState(''),[category,setCategory]=useState(''),[offset,setOffset]=useState(0),[selected,setSelected]=useState<Set<string>>(new Set()),[context,setContext]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const serial=useRef(0),lock=useRef(false);useEffect(()=>()=>{serial.current++;},[]);
 const run=async(fn:(ticket:number)=>Promise<void>)=>{if(lock.current||disabled)return;lock.current=true;const ticket=++serial.current;setBusy(true);setError('');setNotice('');try{await fn(ticket);}catch(e){if(serial.current===ticket)setError(runtimeError(e));}finally{lock.current=false;if(serial.current===ticket)setBusy(false);}};
 const load=(f:File)=>void run(async ticket=>{
  setLoaded(null);setSelected(new Set());setQuery('');setCategory('');setOffset(0);setContext('');
  if(!f.size||f.size>MAX_REPORT_BYTES)throw new Error('Select a non-empty report up to 8 MiB');
  const bytes=await f.arrayBuffer();const raw=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
  const report=readOfflineReport(raw),digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(b=>b.toString(16).padStart(2,'0')).join('');
  if(serial.current===ticket)setLoaded({report,digest,filename:f.name});
 });
 const rows=loaded?.report.rows??[],filtered=filterReport(rows,query,category),categories=Array.from(new Set(rows.map(r=>r.category))).sort();
 const toggle=(id:string)=>{setNotice('');setSelected(old=>{const next=new Set(old);if(next.has(id))next.delete(id);else if(next.size<100)next.add(id);return next;});};
 const save=()=>void run(async ticket=>{if(!loaded)throw new Error('Load a report first');const content=reportSummary(loaded.report,selected,loaded.digest,context);if(!window.confirm(`Store selected report fields as unverified evidence (${scopeLabel??'workspace-wide'})? Review confidential text before storing.`))return;
  const attachment={name:`${loaded.report.kind}-review.json`,note:`Offline report summary; original SHA-256 ${loaded.digest}. Not a verified finding.`,content:Array.from(new TextEncoder().encode(content))};
  if(onAttach)await onAttach(attachment);else await invoke('evidence_attach',{workspaceId,input:{host_id:null,investigation_id:null,...attachment}});
  if(serial.current===ticket){setNotice('Reviewed summary saved to the evidence register.');setSelected(new Set());}if(!onAttach)await onChanged();
 });
 return <section className="panel"><h2>Offline report review</h2><p className="subtle">Import a local SARIF 2.1.0 result file, CycloneDX JSON component inventory or SPDX 2.2/2.3 JSON package inventory. Only selected summary fields are retained; source locations, snippets, fixes and embedded vulnerability data are not extracted. No network, inferred asset association or automatic findings.</p>{scopeLabel&&<p className="subtle">Evidence scope: {scopeLabel}</p>}<label>Report file<input type="file" accept=".json,.sarif,.cdx,application/json" disabled={disabled||busy} onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)load(f);}}/></label>
 {error&&<p role="alert" className="error">{error}</p>}{notice&&<p role="status">{notice}</p>}{loaded&&<><p>{loaded.filename} · {loaded.report.kind} {loaded.report.version} · {rows.length} rows</p><p style={{overflowWrap:'anywhere'}}>Original SHA-256: {loaded.digest}</p><div className="reference-controls"><input aria-label="Search imported rows" placeholder="Filter by text" maxLength={200} disabled={disabled||busy} value={query} onChange={e=>{setQuery(e.target.value);setOffset(0);}}/><select aria-label="Report category" disabled={disabled||busy} value={category} onChange={e=>{setCategory(e.target.value);setOffset(0);}}><option value="">All categories</option>{categories.map(c=><option key={c} value={c}>{c}</option>)}</select></div><p>{filtered.length} matching · {selected.size} selected across all pages (maximum 100)</p>
 {filtered.slice(offset,offset+25).map(row=><article className="record" key={row.id}><label><input type="checkbox" checked={selected.has(row.id)} disabled={disabled||busy||(!selected.has(row.id)&&selected.size>=100)} onChange={()=>toggle(row.id)}/> {row.name} · {row.category}</label><p style={{overflowWrap:'anywhere',whiteSpace:'pre-wrap'}}>{row.detail}</p><small style={{overflowWrap:'anywhere'}}>{row.source} · {row.id}</small></article>)}{!filtered.length&&<p>No matching report rows.</p>}
 <div className="reference-page"><button disabled={disabled||busy||offset===0} onClick={()=>setOffset(o=>Math.max(0,o-25))}>Previous</button><span>Page {Math.floor(offset/25)+1}</span><button disabled={disabled||busy||offset+25>=filtered.length} onClick={()=>setOffset(o=>o+25)}>Next</button></div><button disabled={disabled||busy||!selected.size} onClick={()=>setSelected(new Set())}>Clear all selected rows</button><label>Review context<textarea maxLength={1024} disabled={disabled||busy} value={context} onChange={e=>{setContext(e.target.value);setNotice('');}} placeholder="Source, scope, limitations and independent verification needed"/></label><p className="subtle">The saved summary is not the original report. The workspace database is not encrypted. Keep the original file independently.</p><button disabled={disabled||busy||!selected.size||!context.trim()} onClick={save}>Save selected summary to evidence</button></>}
 <InventoryComparison workspaceId={workspaceId} onChanged={onChanged} disabled={disabled||busy} scopeLabel={scopeLabel} onAttach={onAttach}/>
 </section>;
}
