import {useEffect,useMemo,useRef,useState} from 'react';
import {MAX_TRACKER_BYTES,reviewMaintenance,sourceDeclarations} from './debian-maintenance';
import type {MaintenanceState} from './debian-maintenance';
import type {LocalPackage} from './local-package-inventory';
const labels:Record<MaintenanceState,string>={'review-update':'Review official update','at-or-after-fix':'At or after published fix','not-affected-in-tracker':'Archive marked not affected','unresolved':'Unresolved'};
type Tracker={data:unknown;digest:string;name:string};
export function DebianMaintenance({rows,inventoryDigest}:{rows:LocalPackage[];inventoryDigest:string}){
 const sources=useMemo(()=>sourceDeclarations(rows),[rows]);
 const [tracker,setTracker]=useState<Tracker|null>(null),[selection,setSelection]=useState(''),[suite,setSuite]=useState(''),[approved,setApproved]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[query,setQuery]=useState(''),[filter,setFilter]=useState<MaintenanceState|'all'>('all'),[offset,setOffset]=useState(0);
 const ticket=useRef(0);useEffect(()=>()=>{ticket.current++;},[]);
 const selected=selection!==''?sources[Number(selection)]:undefined;
 const load=async(f:File)=>{const t=++ticket.current;setBusy(true);setTracker(null);setApproved(false);setError('');setOffset(0);try{
  if(!f.size||f.size>MAX_TRACKER_BYTES)throw new Error('Choose a nonempty Debian tracker snapshot up to 128 MiB.');
  const bytes=await f.arrayBuffer();const digest=await crypto.subtle.digest('SHA-256',bytes);
  const data:unknown=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  if(!data||typeof data!=='object'||Array.isArray(data))throw new Error('Expected a tracker JSON object.');
  if(t===ticket.current)setTracker({data,name:f.name,digest:Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')});
 }catch(e){if(t===ticket.current)setError(e instanceof Error?e.message:'Unable to read snapshot.');}finally{if(t===ticket.current)setBusy(false);}};
 const review=useMemo(()=>{if(!approved||!tracker||!selected)return null;try{return {result:reviewMaintenance(tracker.data,selected,suite),error:''};}catch(e){return {result:null,error:e instanceof Error?e.message:'Review failed.'};}},[approved,tracker,selected,suite]);
 const result=review?.result;
 const matches=useMemo(()=>result?.rows.filter(r=>(filter==='all'||r.state===filter)&&r.id.toLowerCase().includes(query.trim().toLowerCase()))??[],[result,filter,query]);
 const counts=useMemo(()=>{const out=new Map<MaintenanceState,number>();for(const row of result?.rows??[])out.set(row.state,(out.get(row.state)??0)+1);return out;},[result]);
 return <details className="home-recent"><summary>Debian security maintenance review (local computer)</summary>
 <p className="subtle">Use a locally downloaded official Debian Security Tracker JSON snapshot. Only the source package declarations from the current local dpkg collection are offered here. No mission targets, automatic downloads, installation or exploitation.</p>
 <p>Source: security-tracker.debian.org/tracker/data/json. The snapshot may be stale; its hash identifies bytes, not authenticity.</p>
 <label>Tracker JSON<input type="file" accept=".json,application/json" disabled={busy} onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)void load(f);}}/></label>
 {busy&&<p role="status">Reading snapshot…</p>}{error&&<p role="alert" className="error">{error}</p>}
 {tracker&&<p style={{overflowWrap:'anywhere'}}>{tracker.name} · SHA-256 {tracker.digest}</p>}
 <label>Exact Debian suite codename<input placeholder="e.g. trixie" maxLength={32} value={suite} onChange={e=>{setSuite(e.target.value);setApproved(false);setOffset(0);}}/></label>
 <label>Installed source package<select value={selection} onChange={e=>{setSelection(e.target.value);setApproved(false);setOffset(0);}}><option value="">Select a source declaration</option>{sources.map((s,i)=><option key={`${s.name}:${s.version}`} value={String(i)}>{s.name} · {s.version} ({s.binaryCount} binary packages)</option>)}</select></label>
 {!sources.length&&<p>Source package metadata is unavailable. Recollect the local inventory with this release of ARX.</p>}
 <label><input type="checkbox" checked={approved} disabled={!selected||!tracker||busy||!/^[a-z][a-z0-9-]{0,31}$/.test(suite)} onChange={e=>{setApproved(e.target.checked);setOffset(0);}}/> I verified this local package's Debian archive origin and suite, and the tracker snapshot's origin and date. Backports, third-party builds and mixed suites need independent review.</label>
 {review?.error&&<p role="alert" className="error">{review.error}</p>}
 {result&&<><p style={{overflowWrap:'anywhere'}}>Inventory SHA-256 {inventoryDigest}</p><p>{result.sourceListed?`${result.rows.length} CVE records; ${result.omitted} non-CVE keys omitted.`:'Source package not listed; no conclusion possible.'} An empty result is not proof of security.</p>
 <p>{(Object.keys(labels) as MaintenanceState[]).map(k=>`${labels[k]}: ${counts.get(k)??0}`).join(' · ')}</p>
 <label>Filter by reference<input value={query} maxLength={60} onChange={e=>{setQuery(e.target.value);setOffset(0);}}/></label><label>Review state<select value={filter} onChange={e=>{setFilter(e.target.value as MaintenanceState|'all');setOffset(0);}}><option value="all">All</option>{(Object.keys(labels) as MaintenanceState[]).map(k=><option key={k} value={k}>{labels[k]}</option>)}</select></label>
 {matches.slice(offset,offset+30).map(r=><div key={r.id} className="home-recent-row"><span><strong>{r.id}</strong><small>{labels[r.state]} · tracker: {r.status} · published fix: {r.fixedVersion??'—'}</small><small>{r.reason}</small></span></div>)}
 <div className="reference-page"><button disabled={!offset} onClick={()=>setOffset(n=>Math.max(0,n-30))}>Previous</button><span>{matches.length} rows · page {Math.floor(offset/30)+1}</span><button disabled={offset+30>=matches.length} onClick={()=>setOffset(n=>n+30)}>Next</button></div></>}
 <p className="subtle">These are documentary maintenance comparisons, not vulnerability confirmation. Archive versions in the repositories field are not fixed-version boundaries. No results are written to mission data.</p></details>;
}
