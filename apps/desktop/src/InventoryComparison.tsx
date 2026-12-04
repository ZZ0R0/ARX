import {useEffect,useMemo,useRef,useState} from 'react';
import {invoke} from '@tauri-apps/api/core';
import {MAX_REPORT_BYTES,readOfflineReport} from './offline-report';
import type {OfflineReport} from './offline-report';
import {compareInventories,inventoryComparisonDocument} from './inventory-comparison';
import type {ChangeKind} from './inventory-comparison';
import type {ReviewedReportAttachment} from './OfflineReports';
import {runtimeError} from './runtime';
type Source={report:OfflineReport;digest:string;name:string};
const kinds:ChangeKind[]=['ambiguous','unresolved','changed','added','removed','unchanged'];
const labels:Record<ChangeKind,string>={ambiguous:'Ambiguous',unresolved:'Unresolved identity',changed:'Different version strings',added:'Later only',removed:'Earlier only',unchanged:'Equal declarations'};
export function InventoryComparison({workspaceId,onChanged,disabled=false,scopeLabel,onAttach}:{workspaceId:string;onChanged:()=>Promise<void>;disabled?:boolean;scopeLabel?:string;onAttach?:(attachment:ReviewedReportAttachment)=>Promise<void>}){
 const [before,setBefore]=useState<Source|null>(null),[after,setAfter]=useState<Source|null>(null),[filter,setFilter]=useState(''),[query,setQuery]=useState(''),[offset,setOffset]=useState(0),[selected,setSelected]=useState<Set<string>>(new Set()),[context,setContext]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const serial=useRef(0),lock=useRef(false);useEffect(()=>()=>{serial.current++;},[]);
 const changes=useMemo(()=>before&&after?compareInventories(before.report,after.report):[],[before,after]);
 const counts=useMemo(()=>{const result=new Map<ChangeKind,number>();for(const c of changes)result.set(c.kind,(result.get(c.kind)??0)+1);return result;},[changes]);
 const filtered=useMemo(()=>changes.filter(c=>(!filter||c.kind===filter)&&c.coordinate.toLowerCase().includes(query.trim().toLowerCase())),[changes,filter,query]);
 const run=async(fn:(ticket:number)=>Promise<void>)=>{if(lock.current||disabled)return;lock.current=true;const ticket=++serial.current;setBusy(true);setError('');setNotice('');try{await fn(ticket);}catch(e){if(serial.current===ticket)setError(runtimeError(e));}finally{lock.current=false;if(serial.current===ticket)setBusy(false);}};
 const load=(side:'before'|'after',f:File)=>void run(async ticket=>{
  const setter=side==='before'?setBefore:setAfter;setter(null);setSelected(new Set());setOffset(0);setContext('');
  if(!f.size||f.size>MAX_REPORT_BYTES)throw new Error('Choose a nonempty inventory up to 8 MiB.');
  const bytes=await f.arrayBuffer(),report=readOfflineReport(new TextDecoder('utf-8',{fatal:true}).decode(bytes));if(report.kind==='sarif')throw new Error('Choose CycloneDX or SPDX, not SARIF.');
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(b=>b.toString(16).padStart(2,'0')).join('');if(serial.current===ticket)setter({report,digest,name:f.name});
 });
 const save=()=>void run(async ticket=>{
  if(!before||!after)throw new Error('Choose both inventories.');const content=inventoryComparisonDocument(changes,selected,before.digest,after.digest,context);
  if(!window.confirm(`Save selected comparison groups as unverified evidence (${scopeLabel??'workspace-wide'})?`))return;
  const attachment={name:'inventory-comparison.json',note:`Declared inventory comparison. Earlier SHA-256 ${before.digest}; later SHA-256 ${after.digest}. Not a verified finding.`,content:Array.from(new TextEncoder().encode(content))};
  if(onAttach)await onAttach(attachment);else await invoke('evidence_attach',{workspaceId,input:{host_id:null,investigation_id:null,...attachment}});
  if(serial.current===ticket){setNotice('Comparison saved to evidence.');setSelected(new Set());}if(!onAttach)await onChanged();
 });
 return <details className="library-details"><summary>Compare two software inventories</summary><p className="subtle">Use independently collected inventories with comparable scope. Matching uses a restricted plain versioned PURL subset; qualified, encoded, inconsistent or missing identifiers remain unresolved. No automatic vulnerability or patch-state inference.</p>
 {(['before','after'] as const).map(side=>{const s=side==='before'?before:after;return <label key={side}>{side==='before'?'Earlier inventory':'Later inventory'}<input type="file" accept=".json,.cdx,application/json" disabled={disabled||busy} onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)load(side,f);}}/>{s&&<small style={{overflowWrap:'anywhere'}}>{s.name} · {s.report.rows.length} declarations · SHA-256 {s.digest}</small>}</label>;})}
 {error&&<p role="alert" className="error">{error}</p>}{notice&&<p role="status">{notice}</p>}{before&&after&&<><p>{kinds.map(k=>`${labels[k]}: ${counts.get(k)??0}`).join(' · ')}</p><div className="reference-controls"><input aria-label="Filter coordinates" value={query} maxLength={200} onChange={e=>{setQuery(e.target.value);setOffset(0);}}/><select aria-label="Comparison category" value={filter} onChange={e=>{setFilter(e.target.value);setOffset(0);}}><option value="">All categories</option>{kinds.map(k=><option key={k} value={k}>{labels[k]}</option>)}</select></div><p>{filtered.length} groups · {selected.size} selected</p>
 {filtered.slice(offset,offset+25).map(c=><article className="record" key={c.id}><label><input type="checkbox" checked={selected.has(c.id)} disabled={disabled||busy||c.before.length>5||c.after.length>5||(!selected.has(c.id)&&selected.size>=100)} onChange={()=>setSelected(old=>{const next=new Set(old);if(next.has(c.id))next.delete(c.id);else if(next.size<100)next.add(c.id);return next;})}/>{c.coordinate} · {labels[c.kind]}</label><p>{c.reason}</p>{(['before','after'] as const).map(side=><div key={side}><strong>{side==='before'?'Earlier':'Later'} ({c[side].length})</strong>{c[side].slice(0,5).map(r=><p key={r.id} style={{overflowWrap:'anywhere'}}>{r.name} · {r.detail} · {r.source}</p>)}{c[side].length>5&&<small>Large ambiguous group: review the original inventories; this group cannot be saved from the preview.</small>}</div>)}</article>)}
 <div className="reference-page"><button disabled={offset===0||busy} onClick={()=>setOffset(o=>Math.max(0,o-25))}>Previous</button><span>Page {Math.floor(offset/25)+1}</span><button disabled={offset+25>=filtered.length||busy} onClick={()=>setOffset(o=>o+25)}>Next</button></div><button disabled={busy||disabled||!selected.size} onClick={()=>setSelected(new Set())}>Clear selection</button><label>Review context<textarea maxLength={1024} disabled={disabled||busy} value={context} onChange={e=>setContext(e.target.value)} placeholder="Scope, collection dates, source artifacts and limitations"/></label><button disabled={disabled||busy||!selected.size||!context.trim()} onClick={save}>Save selected comparison groups</button><p className="subtle">The evidence register is not encrypted. Retain both originals separately.</p></>}
 </details>;
}
