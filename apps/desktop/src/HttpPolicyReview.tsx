import {useEffect,useRef,useState} from 'react';
import {HTTP_POLICY_KEYS,MAX_HTTP_POLICY_BYTES,parseHttpPolicyResponse,readHttpPolicy,evaluateHttpPolicy,summarizeHttpPolicyBatch} from './http-policy-review';
import {MAX_POLICY_BYTES} from './policy-controls';
import type {Policy} from './policy-controls';
import type {ReviewedReportAttachment} from './OfflineReports';
import {runtimeError} from './runtime';
type Source<T>={data:T;digest:string;name:string};
async function read<T>(file:File,limit:number,parse:(s:string)=>T):Promise<Source<T>>{
 if(!file.size||file.size>limit)throw new Error('File is empty or exceeds the supported size');
 const bytes=await file.arrayBuffer();const data=parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(x=>x.toString(16).padStart(2,'0')).join('');return {data,digest,name:file.name};
}
const example={schema_version:1,id:'fictional-response-policy',revision:'1',controls:[{id:'transport-declaration',key:'hsts.present',description:'Header declaration for this fictional response',test:{op:'exact',value:'yes'}},{id:'transport-duration',key:'hsts.max-age',description:'Fictional approved range',test:{op:'integer-range',min:'60',max:'120'}},{id:'media-mode',key:'nosniff.value',description:'Expected documented token',test:{op:'exact',value:'nosniff'}}]};
export function HttpPolicyReview({disabled=false,onAttach}:{disabled?:boolean;onAttach?:(attachment:ReviewedReportAttachment)=>Promise<void>}){
 const [policy,setPolicy]=useState<Source<Policy>|null>(null),[captures,setCaptures]=useState<Source<Map<string,string>>[]>([]),[scope,setScope]=useState(''),[confirmed,setConfirmed]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[selected,setSelected]=useState(0),[filter,setFilter]=useState('all'),[page,setPage]=useState(0);
 const generation=useRef(0),lock=useRef(false);useEffect(()=>()=>{generation.current++;},[]);
 const reset=()=>{setConfirmed(false);setSelected(0);setPage(0);setNotice('');};
 const run=async(fn:(ticket:number)=>Promise<void>)=>{if(disabled||lock.current)return;lock.current=true;const ticket=++generation.current;setBusy(true);setError('');setNotice('');try{await fn(ticket);}catch(e){if(ticket===generation.current)setError(runtimeError(e));}finally{lock.current=false;if(ticket===generation.current)setBusy(false);}};
 const loadPolicy=(f:File)=>void run(async ticket=>{reset();setPolicy(null);const p=await read(f,MAX_POLICY_BYTES,readHttpPolicy);if(ticket===generation.current)setPolicy(p);});
 const loadCaptures=(files:File[])=>void run(async ticket=>{reset();setCaptures([]);if(!files.length||files.length>20)throw new Error('Select between 1 and 20 separate redacted header files');const next=[];for(const f of files){next.push(await read(f,MAX_HTTP_POLICY_BYTES,parseHttpPolicyResponse));}if(new Set(next.map(c=>c.digest)).size!==next.length)throw new Error('Duplicate response capture');if(ticket===generation.current)setCaptures(next);});
 const reviews=confirmed&&policy?captures.map(c=>({sha256:c.digest,results:evaluateHttpPolicy(policy.data,c.data)})):[];
 const current=reviews[selected]?.results??[];const visible=current.filter(r=>filter==='all'||r.status===filter);
 const attach=()=>void run(async ticket=>{if(!policy||!reviews.length||!onAttach)throw new Error('Review the policy and captures first');const content=summarizeHttpPolicyBatch(policy.data,policy.digest,reviews,scope.trim());if(!window.confirm('Store the review summary with control IDs, reviewed scope and source digests? No raw header values are included.'))return;await onAttach({name:'http-policy-review.json',note:'Documentary review of explicitly supplied HTTP response excerpts; no live validation or vulnerability verdict.',content:Array.from(new TextEncoder().encode(content))});if(ticket===generation.current)setNotice('HTTP response policy review attached.');});
 return <details className="advice-course"><summary>Review documented HTTP response policy</summary><div className="pipe-form">
 <p className="subtle">Use a versioned owner-approved policy and separately supplied minimized header files. Confirm the same policy applies to every capture and that redaction has preserved all policy headers. Do not include cookies, authorization headers, secrets, bodies or personal information. No request is sent.</p>
 <details><summary>Illustrative policy format and supported keys</summary><pre className="advice-command">{JSON.stringify(example,null,2)}</pre><p>{HTTP_POLICY_KEYS.join(', ')}</p><p className="subtle">Presence keys are yes/no. Missing or unsupported value keys remain unresolved; CSP is presence-only. No default policy is applied.</p></details>
 <label>Approved policy JSON<input type="file" accept=".json,application/json" disabled={disabled||busy} onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)loadPolicy(f);}}/></label>
 {policy&&<p>{policy.data.id} / {policy.data.revision} · {policy.data.controls.length} controls · SHA-256 {policy.digest}</p>}
 <label>Separate redacted response header files (up to 20)<input multiple type="file" accept=".txt,.headers,text/plain" disabled={disabled||busy} onChange={e=>{const fs=Array.from(e.currentTarget.files??[]);e.currentTarget.value='';if(fs.length)loadCaptures(fs);}}/></label>
 {captures.map((c,i)=><p key={c.digest} style={{overflowWrap:'anywhere'}}>Capture {i+1} · {c.name} · SHA-256 {c.digest}</p>)}
 <label>Reviewed scope and capture context<input value={scope} maxLength={512} disabled={disabled||busy} onChange={e=>{setScope(e.target.value);reset();}} placeholder="Approved policy scope, request contexts and capture dates"/></label>
 <label><input type="checkbox" checked={confirmed} disabled={disabled||busy||!policy||!captures.length||!scope.trim()} onChange={e=>{setConfirmed(e.target.checked);setPage(0);setNotice('');}}/> I verified capture provenance, policy scope and that all supplied files are redacted without removing policy headers.</label>
 {error&&<p role="alert" className="pipe-warning">{error}</p>}{notice&&<p role="status">{notice}</p>}
 {!!reviews.length&&<><label>Capture<select value={selected} onChange={e=>{setSelected(Number(e.target.value));setPage(0);}}>{reviews.map((c,i)=><option key={c.sha256} value={i}>Capture {i+1}</option>)}</select></label><p>{(['satisfied','different','unresolved'] as const).map(s=>`${s}: ${current.filter(r=>r.status===s).length}`).join(' · ')}</p><label>Filter<select value={filter} onChange={e=>{setFilter(e.target.value);setPage(0);}}><option value="all">All</option><option value="satisfied">Satisfied</option><option value="different">Different</option><option value="unresolved">Unresolved</option></select></label>
 {visible.slice(page*25,page*25+25).map(r=><article className="record" key={r.id}><strong>{r.id} · {r.status}</strong><p>{r.key} · {r.description}</p><small>{r.reason}</small></article>)}
 {!visible.length&&<p>No controls in this category.</p>}<div className="reference-page"><button type="button" disabled={!page} onClick={()=>setPage(p=>p-1)}>Previous</button><span>Page {page+1}</span><button type="button" disabled={(page+1)*25>=visible.length} onClick={()=>setPage(p=>p+1)}>Next</button></div><button type="button" disabled={disabled||busy||!onAttach} onClick={attach}>Attach reviewed batch summary</button><p className="subtle">No raw header values are persisted by this review. A comparison is not a finding or a compliance verdict.</p></>}
 </div></details>;
}
