import {useEffect,useRef,useState} from 'react';
import {invoke} from '@tauri-apps/api/core';
import {runtimeError} from './runtime';
import type {ReviewedReportAttachment} from './OfflineReports';
type Kind='leaf'|'roots'|'intermediates';
type Material={raw:string;digest:string;name:string};
type Result={schema_version:1;verdict:'verified'|'not-verified'|'indeterminate';exit_code:number|null;stdout:string;stderr:string;identity:string;epoch_seconds:number;policy:string};
const limits:Record<Kind,number>={leaf:16384,roots:262144,intermediates:131072};
const names:Record<Kind,string>={leaf:'Public server certificate',roots:'Approved trust anchor bundle',intermediates:'Intermediate certificate bundle (optional)'};
function time(value:string):number{
 if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(value))throw new Error('Use an exact UTC instant: YYYY-MM-DDTHH:mm:ssZ');
 const d=new Date(value),n=d.getTime()/1000;
 if(!Number.isFinite(n)||n<0||n>4102444800||d.toISOString().replace('.000Z','Z')!==value)throw new Error('Invalid UTC instant (1970–2100)');
 return n;
}
export function CertificateTrustReview({disabled=false,onAttach}:{disabled?:boolean;onAttach?:(attachment:ReviewedReportAttachment)=>Promise<void>}){
 const [files,setFiles]=useState<Partial<Record<Kind,Material>>>({}),[identity,setIdentity]=useState(''),[instant,setInstant]=useState(()=>new Date().toISOString().slice(0,19)+'Z'),[approved,setApproved]=useState(false),[busy,setBusy]=useState(false),[result,setResult]=useState<Result|null>(null),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const generation=useRef(0),lock=useRef(false);useEffect(()=>()=>{generation.current++;},[]);
 const reset=()=>{setApproved(false);setResult(null);setNotice('');setError('');};
 const run=async(fn:(ticket:number)=>Promise<void>)=>{if(disabled||lock.current)return;lock.current=true;const ticket=++generation.current;setBusy(true);setError('');setNotice('');try{await fn(ticket);}catch(e){if(ticket===generation.current)setError(runtimeError(e));}finally{lock.current=false;if(ticket===generation.current)setBusy(false);}};
 const load=(kind:Kind,f:File)=>void run(async ticket=>{
  reset();setFiles(previous=>({...previous,[kind]:undefined}));
  if(!f.size||f.size>limits[kind])throw new Error('Empty or oversized public PEM file');
  const bytes=await f.arrayBuffer(),raw=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes);
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
  if(ticket===generation.current)setFiles(previous=>({...previous,[kind]:{raw,digest,name:f.name}}));
 });
 const verify=()=>void run(async ticket=>{
  setResult(null);if(!approved||!files.leaf||!files.roots)throw new Error('Confirm both public files and their intended scope');
  const epochSeconds=time(instant),expected=identity.trim();
  const r=await invoke<Result>('verify_public_trust',{leaf:files.leaf.raw,roots:files.roots.raw,intermediates:files.intermediates?.raw??'',identity:expected,epochSeconds,approved:true});
  if(r.schema_version!==1||!['verified','not-verified','indeterminate'].includes(r.verdict)||r.identity!==expected||r.epoch_seconds!==epochSeconds||r.policy!=='sslserver/auth_level=2/explicit-anchors'||typeof r.stdout!=='string'||typeof r.stderr!=='string')throw new Error('Unexpected trust-review response');
  if(ticket===generation.current)setResult(r);
 });
 const attach=()=>void run(async ticket=>{
  if(!onAttach||!result||!approved||!files.leaf||!files.roots)throw new Error('Complete the trust review first');
  if(!window.confirm('Store the review identity, UTC instant, policy, verdict and file digests? Certificate contents and raw tool output are omitted.'))return;
  const summary={schema_version:1,kind:'offline-certificate-trust-review',identity:result.identity,utc:new Date(result.epoch_seconds*1000).toISOString(),policy:result.policy,verdict:result.verdict,exit_code:result.exit_code,sha256:{leaf:files.leaf.digest,roots:files.roots.digest,intermediates:files.intermediates?.digest??null},limitations:'Offline supplied public files only; no live endpoint, revocation or browser trust verification.'};
  await onAttach({name:'certificate-trust-review.json',note:'Reviewed offline OpenSSL certificate verification; no live endpoint or revocation conclusion.',content:Array.from(new TextEncoder().encode(JSON.stringify(summary,null,2)))});
  if(ticket===generation.current)setNotice('Trust review summary attached.');
 });
 return <details className="advice-course"><summary>Verify supplied certificate trust offline</summary><div className="pipe-form">
 <p className="subtle">Linux, OpenSSL 3. Explicit approved anchors only; no network or system trust store. Supply public certificates from the reviewed scope, never private keys. Checks server purpose, chain, name or IP, time, and authentication security level 2. Does not check revocation, browser-specific policy or the live endpoint.</p>
 {(Object.keys(names) as Kind[]).map(kind=><div key={kind}><label>{names[kind]}<input type="file" accept=".pem,.crt,.cer,text/plain" disabled={disabled||busy} onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)load(kind,f);}}/></label>{files[kind]&&<><p style={{overflowWrap:'anywhere'}}>{files[kind]?.name} · SHA-256 {files[kind]?.digest}</p><button type="button" disabled={disabled||busy} onClick={()=>{reset();setFiles(previous=>({...previous,[kind]:undefined}));}}>Remove file</button></>}</div>)}
 <label>Expected DNS name or IP address<input value={identity} maxLength={253} disabled={disabled||busy} onChange={e=>{reset();setIdentity(e.target.value);}} placeholder="service.example.test"/></label>
 <label>Reference instant in UTC<input value={instant} maxLength={20} disabled={disabled||busy} onChange={e=>{reset();setInstant(e.target.value);}}/></label>
 <label><input type="checkbox" checked={approved} disabled={disabled||busy||!files.leaf||!files.roots||!identity.trim()} onChange={e=>{setResult(null);setNotice('');setApproved(e.target.checked);}}/> I confirm the approved trust anchors, public material, expected identity and review time.</label>
 <button type="button" disabled={disabled||busy||!approved} onClick={verify}>{busy?'Working…':'Verify offline'}</button>
 {error&&<p role="alert" className="pipe-warning">{error}</p>}{notice&&<p role="status">{notice}</p>}
 {result&&<><strong>{result.verdict}</strong><p>OpenSSL exit: {result.exit_code??'unknown'} · {result.policy}</p><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{result.stdout+'\n'+result.stderr}</pre><p className="subtle">This result concerns the supplied certificate set and policy only. It is not a finding or proof of the live endpoint's identity.</p><button type="button" disabled={disabled||busy||!onAttach} onClick={attach}>Attach reviewed summary</button></>}
 </div></details>;
}
