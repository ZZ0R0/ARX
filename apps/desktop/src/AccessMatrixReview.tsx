import {useEffect,useMemo,useRef,useState} from 'react';
import {MAX_MATRIX_BYTES,readMatrix,reviewMatrix,matrixSummary} from './access-matrix';
import type {MatrixRow,MatrixStatus} from './access-matrix';
import type {ReviewedReportAttachment} from './OfflineReports';
import {runtimeError} from './runtime';
type Source={rows:MatrixRow[];digest:string;name:string};
const statuses:MatrixStatus[]=['consistent','different','unresolved','not-covered'];
export function AccessMatrixReview({disabled=false,onAttach}:{disabled?:boolean;onAttach?:(attachment:ReviewedReportAttachment)=>Promise<void>}){
 const [policy,setPolicy]=useState<Source|null>(null),[observed,setObserved]=useState<Source|null>(null),[scope,setScope]=useState(''),[confirmed,setConfirmed]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[filter,setFilter]=useState<MatrixStatus|'all'>('all'),[offset,setOffset]=useState(0);
 const serial=useRef(0),lock=useRef(false);useEffect(()=>()=>{serial.current++;},[]);
 const reset=()=>{setConfirmed(false);setOffset(0);setNotice('');};
 const run=async(fn:(ticket:number)=>Promise<void>)=>{if(disabled||lock.current)return;lock.current=true;const ticket=++serial.current;setBusy(true);setError('');setNotice('');try{await fn(ticket);}catch(e){if(serial.current===ticket)setError(runtimeError(e));}finally{lock.current=false;if(serial.current===ticket)setBusy(false);}};
 const load=(file:File,isPolicy:boolean)=>void run(async ticket=>{
  reset();const set=isPolicy?setPolicy:setObserved;set(null);
  if(!file.size||file.size>MAX_MATRIX_BYTES)throw new Error('Select a nonempty TSV file up to 256 KiB');
  const bytes=await file.arrayBuffer(),rows=readMatrix(new TextDecoder('utf-8',{fatal:true}).decode(bytes),isPolicy);
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
  if(serial.current===ticket)set({rows,digest,name:file.name});
 });
 const rows=useMemo(()=>confirmed&&policy&&observed?reviewMatrix(policy.rows,observed.rows):[],[confirmed,policy,observed]);
 const visible=rows.filter(r=>filter==='all'||r.status===filter);
 const attach=()=>void run(async ticket=>{
  if(!onAttach||!policy||!observed||!confirmed||!rows.length)throw new Error('Review both sources first');
  const content=matrixSummary(rows,policy.digest,observed.digest,scope);
  if(!window.confirm('Store control IDs, documentary outcomes, scope and both source digests? Principal and resource aliases are omitted.'))return;
  await onAttach({name:'access-matrix-review.json',note:'Documentary access-policy comparison; no effective-access or compliance verdict.',content:Array.from(new TextEncoder().encode(content))});
  if(serial.current===ticket)setNotice('Review attached to investigation.');
 });
 return <details className="advice-course"><summary>Reconcile approved access decisions</summary><div className="pipe-form">
 <p className="subtle">Compare independently approved policy and already recorded access decisions. No access is attempted. Use pseudonymous control, principal, resource and action aliases, never passwords, real account names or sensitive paths.</p>
 <details><summary>TSV format and synthetic example</summary><pre className="advice-command">{'control_id\tprincipal_alias\tresource_alias\taction\tdecision\nC01\treader\tdemo-report\tread\tallow\nC02\treader\tdemo-report\tedit\tdeny'}</pre><p>Both files use this header. Observations may also declare unknown. IDs and tuples must be unique, and aliases must match exactly. Maximum 1,000 rows per source.</p></details>
 <label>Approved policy TSV<input type="file" accept=".tsv,.txt,text/plain" disabled={disabled||busy} onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)load(f,true);}}/></label>
 {policy&&<p style={{overflowWrap:'anywhere'}}>{policy.name} · {policy.rows.length} controls · SHA-256 {policy.digest}</p>}
 <label>Recorded decisions TSV<input type="file" accept=".tsv,.txt,text/plain" disabled={disabled||busy} onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)load(f,false);}}/></label>
 {observed&&<p style={{overflowWrap:'anywhere'}}>{observed.name} · {observed.rows.length} observations · SHA-256 {observed.digest}</p>}
 <label>Reviewed scope and source<input value={scope} maxLength={512} disabled={disabled||busy} onChange={e=>{setScope(e.target.value);reset();}} placeholder="Approved policy revision, capture period, identity namespace"/></label>
 <label><input type="checkbox" checked={confirmed} disabled={disabled||busy||!policy||!observed||!scope.trim()} onChange={e=>{setConfirmed(e.target.checked);setOffset(0);setNotice('');}}/> I verified the approval, comparable scope, and redaction of both sources.</label>
 {error&&<p role="alert" className="pipe-warning">{error}</p>}{notice&&<p role="status">{notice}</p>}
 {!!rows.length&&<><p>{statuses.map(s=>`${s}: ${rows.filter(r=>r.status===s).length}`).join(' · ')}</p><label>Filter<select value={filter} onChange={e=>{setFilter(e.target.value as typeof filter);setOffset(0);}}><option value="all">All outcomes</option>{statuses.map(s=><option key={s} value={s}>{s}</option>)}</select></label>
 {visible.slice(offset,offset+25).map(r=><article key={r.id} className="record"><strong>{r.id} · {r.status}</strong><p>{r.reason}</p></article>)}{!visible.length&&<p>No outcomes in this category.</p>}
 <div className="reference-page"><button type="button" disabled={offset===0} onClick={()=>setOffset(o=>Math.max(0,o-25))}>Previous</button><span>Page {Math.floor(offset/25)+1}</span><button type="button" disabled={offset+25>=visible.length} onClick={()=>setOffset(o=>o+25)}>Next</button></div>
 <button type="button" disabled={disabled||busy||!onAttach} onClick={attach}>Attach reviewed summary</button><p className="subtle">The summary omits principal/resource aliases and decisions. Keep originals separately. The workspace is not fully encrypted. Differences require independent review, not automatic findings.</p></>}
 </div></details>;
}
