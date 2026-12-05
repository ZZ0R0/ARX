import {useEffect,useMemo,useRef,useState} from 'react';
import {MAX_TRACKER_BYTES,MAX_MAINTENANCE_SOURCES,reviewMaintenanceBatch,sourceDeclarations,maintenanceCounts,maintenanceExport} from './debian-maintenance';
import type {MaintenanceState,SourceMaintenance} from './debian-maintenance';
import type {LocalPackage} from './local-package-inventory';
const labels:Record<MaintenanceState,string>={'review-update':'Review official update','at-or-after-fix':'At or after published fix','not-affected-in-tracker':'Archive marked not affected','unresolved':'Unresolved'};
type Tracker={data:unknown;digest:string;name:string};
type Review={results:SourceMaintenance[];reviewedAt:string};
const PAGE=30;
export function DebianMaintenance({rows,inventoryDigest}:{rows:LocalPackage[];inventoryDigest:string}){
 const sources=useMemo(()=>sourceDeclarations(rows),[rows]);
 const [tracker,setTracker]=useState<Tracker|null>(null),[selection,setSelection]=useState<number[]>([]),[suite,setSuite]=useState(''),[approved,setApproved]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const [sourceQuery,setSourceQuery]=useState(''),[sourceOffset,setSourceOffset]=useState(0),[review,setReview]=useState<Review|null>(null),[detail,setDetail]=useState(0),[query,setQuery]=useState(''),[filter,setFilter]=useState<MaintenanceState|'all'>('all'),[offset,setOffset]=useState(0);
 const ticket=useRef(0);useEffect(()=>()=>{ticket.current++;},[]);
 const invalidate=()=>{setApproved(false);setReview(null);setDetail(0);setOffset(0);setNotice('');setError('');};
 const load=async(f:File)=>{const t=++ticket.current;setBusy(true);setTracker(null);invalidate();try{
  if(!f.size||f.size>MAX_TRACKER_BYTES)throw new Error('Choose a nonempty Debian tracker snapshot up to 128 MiB.');
  const bytes=await f.arrayBuffer();const digest=await crypto.subtle.digest('SHA-256',bytes);
  const data:unknown=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  if(!data||typeof data!=='object'||Array.isArray(data))throw new Error('Expected a tracker JSON object.');
  if(t===ticket.current)setTracker({data,name:f.name,digest:Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')});
 }catch(e){if(t===ticket.current)setError(e instanceof Error?e.message:'Unable to read snapshot.');}finally{if(t===ticket.current)setBusy(false);}};
 const available=useMemo(()=>sources.map((s,i)=>({s,i})).filter(({s})=>`${s.name} ${s.version}`.toLowerCase().includes(sourceQuery.trim().toLowerCase())),[sources,sourceQuery]);
 const selected=useMemo(()=>new Set(selection),[selection]);
 const choose=(i:number)=>{invalidate();setSelection(old=>old.includes(i)?old.filter(x=>x!==i):old.length<MAX_MAINTENANCE_SOURCES?[...old,i]:old);};
 const run=()=>{if(!approved||!tracker||busy||!selection.length)return;setReview(null);setError('');setNotice('');setDetail(0);setOffset(0);try{setReview({results:reviewMaintenanceBatch(tracker.data,sources,selection,suite),reviewedAt:new Date().toISOString()});}catch(e){setError(e instanceof Error?e.message:'Review failed.');}};
 const result=review?.results[detail];
 const matches=useMemo(()=>result?.rows.filter(r=>(filter==='all'||r.state===filter)&&r.id.toLowerCase().includes(query.trim().toLowerCase()))??[],[result,filter,query]);
 const totals=useMemo(()=>{const counts=maintenanceCounts([]);let unlisted=0,errors=0,empty=0;for(const r of review?.results??[]){if(r.error)errors++;else if(!r.sourceListed)unlisted++;else if(!r.rows.length)empty++;const local=maintenanceCounts(r.rows);for(const k of Object.keys(labels) as MaintenanceState[])counts[k]+=local[k];}return {counts,unlisted,errors,empty};},[review]);
 const copy=async()=>{if(!review||!tracker)return;const t=++ticket.current;setBusy(true);setNotice('');setError('');try{const text=maintenanceExport(review.results,{suite,inventoryDigest,trackerDigest:tracker.digest,trackerName:tracker.name,reviewedAt:review.reviewedAt});await navigator.clipboard.writeText(text);if(t===ticket.current)setNotice('Review JSON copied. Save it locally; it contains local package coordinates.');}catch(e){if(t===ticket.current)setError(e instanceof Error?e.message:'Copy failed.');}finally{if(t===ticket.current)setBusy(false);}};
 return <details className="home-recent"><summary>Debian security maintenance review (local computer)</summary>
 <p className="subtle">Use a locally downloaded official Debian Security Tracker JSON snapshot. Only the current local dpkg source declarations can be selected. No mission targets, automatic downloads, installation or exploitation.</p>
 <p>Source: security-tracker.debian.org/tracker/data/json. The snapshot may be stale; its hash identifies bytes, not authenticity.</p>
 <label>Tracker JSON<input type="file" accept=".json,application/json" disabled={busy} onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)void load(f);}}/></label>
 {busy&&<p role="status">Working…</p>}{error&&<p role="alert" className="error">{error}</p>}{notice&&<p role="status">{notice}</p>}
 {tracker&&<p style={{overflowWrap:'anywhere'}}>{tracker.name} · SHA-256 {tracker.digest}</p>}
 <label>Exact Debian suite codename<input placeholder="e.g. trixie" maxLength={32} disabled={busy} value={suite} onChange={e=>{setSuite(e.target.value);invalidate();}}/></label>
 <label>Find an installed source package<input value={sourceQuery} maxLength={256} onChange={e=>{setSourceQuery(e.target.value);setSourceOffset(0);}}/></label>
 <p>{selection.length} / {MAX_MAINTENANCE_SOURCES} selected · {available.length} matching declarations. Select only independently verified archive-origin packages.</p>
 <button disabled={busy||!selection.length} onClick={()=>{setSelection([]);invalidate();}}>Clear selection</button>
 {available.slice(sourceOffset,sourceOffset+PAGE).map(({s,i})=><label key={i}><input type="checkbox" checked={selected.has(i)} disabled={busy||(!selected.has(i)&&selection.length>=MAX_MAINTENANCE_SOURCES)} onChange={()=>choose(i)}/>{s.name} · {s.version} ({s.binaryCount} binary packages)</label>)}
 <div className="reference-page"><button disabled={!sourceOffset} onClick={()=>setSourceOffset(n=>Math.max(0,n-PAGE))}>Previous</button><span>Page {Math.floor(sourceOffset/PAGE)+1}</span><button disabled={sourceOffset+PAGE>=available.length} onClick={()=>setSourceOffset(n=>n+PAGE)}>Next</button></div>
 {!sources.length&&<p>Source package metadata is unavailable. Recollect the local inventory with this release of ARX.</p>}
 <label><input type="checkbox" checked={approved} disabled={!selection.length||!tracker||busy||!/^[a-z][a-z0-9-]{0,31}$/.test(suite)} onChange={e=>{setApproved(e.target.checked);setReview(null);setDetail(0);setOffset(0);setNotice('');}}/> I verified the archive origin and suite of every selected local source declaration, and the tracker snapshot origin and date. Backports, third-party builds and mixed suites need independent review.</label>
 <button disabled={!approved||!tracker||busy||!selection.length} onClick={run}>Review selected local sources</button>
 {review&&<><p style={{overflowWrap:'anywhere'}}>Inventory SHA-256 {inventoryDigest} · {review.reviewedAt}</p>
 <p>{review.results.length} selected source declarations reviewed · {sources.length-selection.length} not selected · {totals.unlisted} unlisted · {totals.empty} listed without CVE rows · {totals.errors} errors. Empty results are not proof of security.</p>
 <p>{(Object.keys(labels) as MaintenanceState[]).map(k=>`${labels[k]}: ${totals.counts[k]}`).join(' · ')}</p>
 <button disabled={busy} onClick={()=>void copy()}>Copy full local review JSON</button>
 <label>Source review<select value={detail} onChange={e=>{setDetail(Number(e.target.value));setOffset(0);}}>{review.results.map((r,i)=><option key={i} value={i}>{r.source.name} · {r.source.version} — {r.error?'error':!r.sourceListed?'unlisted':`${maintenanceCounts(r.rows)['review-update']} update reviews, ${maintenanceCounts(r.rows).unresolved} unresolved`}</option>)}</select></label>
 {result&&<><p><strong>{result.source.name} · {result.source.version}</strong></p><p>{result.error?`Review failed: ${result.error}`:result.sourceListed?`${result.rows.length} CVE records; ${result.omitted} non-CVE keys omitted.`:'Source package not listed; no conclusion possible.'}</p>
 <label>Filter by reference<input value={query} maxLength={60} onChange={e=>{setQuery(e.target.value);setOffset(0);}}/></label><label>Review state<select value={filter} onChange={e=>{setFilter(e.target.value as MaintenanceState|'all');setOffset(0);}}><option value="all">All</option>{(Object.keys(labels) as MaintenanceState[]).map(k=><option key={k} value={k}>{labels[k]}</option>)}</select></label>
 {matches.slice(offset,offset+PAGE).map(r=><div key={r.id} className="home-recent-row"><span><strong>{r.id}</strong><small>{labels[r.state]} · tracker: {r.status} · published fix: {r.fixedVersion??'—'}</small><small>{r.reason}</small></span></div>)}
 <div className="reference-page"><button disabled={!offset} onClick={()=>setOffset(n=>Math.max(0,n-PAGE))}>Previous</button><span>{matches.length} rows · page {Math.floor(offset/PAGE)+1}</span><button disabled={offset+PAGE>=matches.length} onClick={()=>setOffset(n=>n+PAGE)}>Next</button></div></>}</>}
 <p className="subtle">These are documentary maintenance comparisons, not vulnerability confirmation. Archive versions in the repositories field are not fixed-version boundaries. No results are written to mission data.</p></details>;
}
