import {useEffect,useRef,useState} from 'react';
import {MAX_POLICY_BYTES,readPolicy,readObservation,reviewControls,policySummary} from './policy-controls';
import type {Policy,Status} from './policy-controls';
import type {ReviewedReportAttachment} from './OfflineReports';
import {runtimeError} from './runtime';

type Source<T>={data:T;digest:string;name:string};
const example={schema_version:1,id:'example-policy',revision:'1',controls:[{id:'retention',key:'retention.days',description:'Documented minimum retention in days',test:{op:'integer-range',min:'30'}},{id:'logging',key:'logging.level',description:'Approved logging levels',test:{op:'one-of',values:['info','notice']}},{id:'owner',key:'ownership.record',description:'Ownership record declared',test:{op:'present'}}]};
async function readFile<T>(f:File,parse:(s:string)=>T):Promise<Source<T>>{
 if(!f.size||f.size>MAX_POLICY_BYTES)throw new Error('Select a nonempty UTF-8 file up to 256 KiB');
 const bytes=await f.arrayBuffer(),data=parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(x=>x.toString(16).padStart(2,'0')).join('');
 return {data,digest,name:f.name};
}
export function PolicyControlsReview({disabled=false,onAttach}:{disabled?:boolean;onAttach?:(attachment:ReviewedReportAttachment)=>Promise<void>}){
 const [policy,setPolicy]=useState<Source<Policy>|null>(null),[observation,setObservation]=useState<Source<Map<string,string>>|null>(null),[scope,setScope]=useState(''),[confirmed,setConfirmed]=useState(false),[filter,setFilter]=useState<'all'|Status>('all'),[offset,setOffset]=useState(0),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const generation=useRef(0),lock=useRef(false);useEffect(()=>()=>{generation.current++;},[]);
 const reset=()=>{setConfirmed(false);setOffset(0);setNotice('');};
 const run=async(fn:(ticket:number)=>Promise<void>)=>{if(disabled||lock.current)return;lock.current=true;const ticket=++generation.current;setBusy(true);setError('');setNotice('');try{await fn(ticket);}catch(e){if(ticket===generation.current)setError(runtimeError(e));}finally{lock.current=false;if(ticket===generation.current)setBusy(false);}};
 const load=(f:File,kind:'policy'|'observation')=>void run(async ticket=>{reset();if(kind==='policy'){setPolicy(null);const data=await readFile(f,readPolicy);if(ticket===generation.current)setPolicy(data);}else{setObservation(null);const data=await readFile(f,readObservation);if(ticket===generation.current)setObservation(data);}});
 const rows=confirmed&&policy&&observation?reviewControls(policy.data,observation.data):[];
 const visible=rows.filter(r=>filter==='all'||r.status===filter);
 const attach=()=>void run(async ticket=>{if(!onAttach||!policy||!observation||!confirmed||!rows.length)throw new Error('Review both sources first');const content=policySummary(policy.data,rows,policy.digest,observation.digest,scope.trim());if(!window.confirm('Store the review summary with control identifiers, scope and both source digests? Values are omitted.'))return;await onAttach({name:'approved-policy-review.json',note:`Documentary policy comparison, policy SHA-256 ${policy.digest}; observation SHA-256 ${observation.digest}. No compliance or vulnerability verdict.`,content:Array.from(new TextEncoder().encode(content))});if(ticket===generation.current)setNotice('Policy review linked to the investigation.');});
 return <details className="advice-course"><summary>Evaluate approved policy controls</summary><div className="pipe-form">
 <p className="subtle">Use a versioned owner-approved JSON policy and a minimized TSV extract of observed settings. This is offline documentary evaluation; it does not inspect a live host or establish effective configuration. Do not include secrets.</p>
 <details><summary>Example policy (illustrative, not a recommended baseline)</summary><pre className="advice-command">{JSON.stringify(example,null,2)}</pre><p>Observation example (one setting, tab, value per line):</p><pre className="advice-command">{'retention.days\t45\nlogging.level\tinfo\nownership.record\treviewed'}</pre><p className="subtle">Operators: present, exact, one-of, integer-range (inclusive decimal strings), contains-all (comma-separated distinct members). Missing and invalid values remain unresolved.</p></details>
 <label>Approved policy JSON<input type="file" accept=".json,application/json" disabled={disabled||busy} onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)load(f,'policy');}}/></label>
 {policy&&<p style={{overflowWrap:'anywhere'}}>{policy.data.id} / {policy.data.revision} · {policy.data.controls.length} controls · SHA-256 {policy.digest}</p>}
 <label>Reviewed observation TSV<input type="file" accept=".tsv,.txt,text/plain" disabled={disabled||busy} onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)load(f,'observation');}}/></label>
 {observation&&<p style={{overflowWrap:'anywhere'}}>{observation.name} · {observation.data.size} settings · SHA-256 {observation.digest}</p>}
 <label>Reviewed scope and capture source<input value={scope} maxLength={512} disabled={disabled||busy} onChange={e=>{setScope(e.target.value);reset();}} placeholder="Instance, effective layer, capture time, policy approval"/></label>
 <label><input type="checkbox" checked={confirmed} disabled={disabled||busy||!policy||!observation||!scope.trim()} onChange={e=>{setConfirmed(e.target.checked);setOffset(0);setNotice('');}}/> I verified policy approval, comparable scope and units, and absence of secrets.</label>
 {error&&<p role="alert" className="pipe-warning">{error}</p>}{notice&&<p role="status">{notice}</p>}
 {!!rows.length&&<><p>{(['satisfied','different','unresolved'] as const).map(s=>`${s}: ${rows.filter(r=>r.status===s).length}`).join(' · ')}</p><label>Filter<select value={filter} onChange={e=>{setFilter(e.target.value as typeof filter);setOffset(0);}}><option value="all">All controls</option><option value="satisfied">Satisfied</option><option value="different">Different</option><option value="unresolved">Unresolved</option></select></label>
 {visible.slice(offset,offset+25).map(r=><article className="record" key={r.id}><strong>{r.id} · {r.status}</strong><p style={{overflowWrap:'anywhere'}}>{r.key} · {r.operator} · {r.description}</p><small>{r.reason}</small></article>)}
 {!visible.length&&<p>No controls in this category.</p>}<div className="reference-page"><button type="button" disabled={offset===0} onClick={()=>setOffset(o=>Math.max(0,o-25))}>Previous</button><span>Page {Math.floor(offset/25)+1}</span><button type="button" disabled={offset+25>=visible.length} onClick={()=>setOffset(o=>o+25)}>Next</button></div>
 <button type="button" disabled={disabled||busy||!onAttach} onClick={attach}>Attach reviewed summary</button><p className="subtle">This records a summary, not the original files. The workspace is not fully encrypted. Review identifiers and scope before saving. Keep both original sources independently.</p></>}
 </div></details>;
}
