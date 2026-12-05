import type {DnsCollector} from "./dns-collector";
import {useRef,useState} from 'react';
import {invoke} from '@tauri-apps/api/core';
import {runtimeError} from './runtime';
import {metadataFactTsv,summarizeMetadata,metadataAdapters} from './metadata-facts';
import type {MetadataFormat} from './metadata-facts';
import type {HttpCollector} from './http-collector';

const MAX_PUBLIC_INPUT=16384;
export function MetadataIntake({endpoint,disabled,onFacts,onNotes,initialFormat,httpCollector,dnsCollector}:{endpoint:string;disabled:boolean;onFacts?:(tsv:string,format:MetadataFormat,provenanceHint?:string)=>void;onNotes?:(notes:string[])=>void;initialFormat?:MetadataFormat;httpCollector?:HttpCollector;dnsCollector?:DnsCollector}){
 const [format,setFormat]=useState<MetadataFormat>(initialFormat??'http'),[raw,setRaw]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const [consent,setConsent]=useState("");const targetKey=format==='http'&&httpCollector?JSON.stringify(httpCollector):format==='dns-soa'&&dnsCollector?JSON.stringify(dnsCollector):"";const authorized=!!targetKey&&consent===targetKey;const [material,setMaterial]=useState(''),[hint,setHint]=useState('');const lock=useRef(false);
 const publicFormat=format==='certificate'||format==='ssh-fingerprint';
 const perform=async(action:()=>Promise<void>)=>{
  if(disabled||lock.current||raw)return;
  lock.current=true;setBusy(true);setError('');
  try{await action();}catch(e){setError(runtimeError(e));}finally{lock.current=false;setBusy(false);}
 };
 const readText=async(file:File,max:number)=>{
  if(!file.size||file.size>max)throw new Error('Empty file or adapter size limit exceeded');
  return new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
 };
 const inspect=async(input:string)=>{
  if(!input.trim()||new TextEncoder().encode(input).length>MAX_PUBLIC_INPUT)throw new Error('Provide exactly one public object up to 16 KiB');
  let result:string,source:string;
  if(format==='certificate'){
   result=await invoke<string>('inspect_public_certificate',{pem:input});source='Local public PEM inspection (OpenSSL); confirm original source';
  }else if(format==='ssh-fingerprint'){
   result=await invoke<string>('inspect_ssh_public_key',{raw:input});source='Local OpenSSH public key inspection (SHA-256); confirm original source';
  }else throw new Error('Select a public object adapter');
  summarizeMetadata(format,result);setRaw(result);setHint(source);setMaterial('');
 };
 const readExcerpt=(file:File)=>void perform(async()=>{
  const text=await readText(file,metadataAdapters[format].limit);summarizeMetadata(format,text);setRaw(text);setHint('');
 });
 const readPublic=(file:File)=>void perform(async()=>inspect(await readText(file,MAX_PUBLIC_INPUT)));
 const collectHttp=()=>void perform(async()=>{
  if(format!=='http'||!httpCollector||!authorized||material)throw new Error('Confirm the selected endpoint and scope');
  setConsent("");
  const result=await invoke<string>('collect_http_headers',{...httpCollector,authorized:true});
  summarizeMetadata('http',result);setRaw(result);setHint(`Single HTTP HEAD via local curl at ${new Date().toISOString()}; ${httpCollector.expectedScheme} ${httpCollector.expectedAddress}:${httpCollector.port}; assessment event ${httpCollector.expectedEvent}`);
 });
 const collectDns=()=>void perform(async()=>{
  if(format!=='dns-soa'||!dnsCollector||!authorized||material)throw new Error('Confirm the DNS endpoint and recorded domain');
  setConsent('');
  const result=await invoke<string>('collect_dns_soa',{...dnsCollector,authorized:true});
  summarizeMetadata('dns-soa',result);setRaw(result);setHint(`Single non-recursive SOA via local dig at ${new Date().toISOString()}; ${dnsCollector.expectedAddress} ${dnsCollector.transport}:${dnsCollector.port}; recorded domain ${dnsCollector.expectedDomain}; assessment event ${dnsCollector.expectedEvent}`);
 });
 const prepare=()=>{
  if(disabled||busy||lock.current)return;
  try{if(onFacts)onFacts(metadataFactTsv(format,endpoint,raw),format,hint||undefined);else if(onNotes)onNotes(summarizeMetadata(format,raw));setRaw('');setHint('');setMaterial('');setError('');}catch(e){setError(e instanceof Error?e.message:'Unable to prepare metadata');}
 };
 return <details className="pipe-detail" open={initialFormat?true:undefined}><summary>Summarize collected metadata</summary>
 <p className="subtle">Use a local file or excerpt, or explicitly request a supported diagnostic on a registered endpoint. Only reviewed summary facts are saved; cookie values and key comments are omitted.</p>
 <label>Format<select disabled={disabled||busy||!!raw||!!material} value={format} onChange={e=>{setFormat(e.target.value as MetadataFormat);setConsent("");setError('');setHint('');}}>{(Object.keys(metadataAdapters) as MetadataFormat[]).map(id=><option key={id} value={id}>{metadataAdapters[id].title}</option>)}</select></label>
 {format==='http'&&httpCollector&&!raw&&!material&&<details className="pipe-detail"><summary>Collect one HTTP response</summary><p className="subtle">{httpCollector.expectedScheme} · {httpCollector.expectedAddress} · TCP {httpCollector.port}. One HEAD request to the root path, no login, redirects, retries or TLS bypass. This makes a network connection.</p><label><input type="checkbox" checked={authorized} disabled={disabled||busy} onChange={e=>setConsent(e.target.checked?targetKey:"")}/> I authorize this single diagnostic on this recorded endpoint.</label><button type="button" disabled={disabled||busy||!authorized} onClick={collectHttp}>{busy?'Collecting…':'Collect reviewed HTTP headers'}</button></details>}
 {format==='dns-soa'&&dnsCollector&&!raw&&!material&&<details className="pipe-detail"><summary>Collect one DNS SOA response</summary><p className="subtle">{dnsCollector.expectedAddress} · {dnsCollector.transport.toUpperCase()} {dnsCollector.port} · {dnsCollector.expectedDomain}. One SOA request without recursion or retry; no automatic follow-up. This makes a network connection.</p><label><input type="checkbox" checked={authorized} disabled={disabled||busy} onChange={e=>setConsent(e.target.checked?targetKey:"")}/> I authorize this single diagnostic on this recorded endpoint and domain.</label><button type="button" disabled={disabled||busy||!authorized} onClick={collectDns}>{busy?'Collecting…':'Collect reviewed DNS SOA'}</button></details>}
 {publicFormat&&!raw&&<details className="pipe-detail" open={initialFormat===format?true:undefined}>
  <summary>{format==='certificate'?'Inspect public PEM certificate':'Inspect OpenSSH public key'}</summary>
  <p className="subtle">{format==='certificate'?'Fixed offline OpenSSL certificate reader; one certificate, not a chain.':'Native SHA-256 fingerprint and structural key metadata; RSA, Ed25519 and NIST ECDSA public keys.'} Never provide a private key. No trust, ownership or endpoint validation is performed.</p>
  <label>Public file<input type="file" accept={format==='certificate'?'.pem,.crt,.cer,text/plain':'.pub,text/plain'} disabled={disabled||busy||!!material} onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)readPublic(f);}}/></label>
  <label>Or paste public material<textarea rows={4} value={material} maxLength={MAX_PUBLIC_INPUT} disabled={disabled||busy} spellCheck={false} onChange={e=>{setMaterial(e.target.value);setError('');}}/></label>
  <button type="button" disabled={disabled||busy||!material.trim()} onClick={()=>void perform(()=>inspect(material))}>{busy?'Inspecting…':'Inspect locally'}</button>
 </details>}
 <label>Read an existing summary<input type="file" accept=".txt,.log,text/plain" disabled={disabled||busy||!!raw||!!material} onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)readExcerpt(f);}}/></label>
 <label>Metadata summary<textarea rows={5} value={raw} maxLength={metadataAdapters[format].limit} disabled={disabled||busy||!!material} onChange={e=>{setRaw(e.target.value);setHint('');setError('');}} spellCheck={false} placeholder={metadataAdapters[format].example}/></label>
 {hint&&<p className="subtle">Collected or computed by the selected diagnostic. Confirm the source and review the summary before recording.</p>}
 <div className="intake-actions"><button type="button" className="quiet-action" disabled={disabled||busy||!!raw||!!material} onClick={()=>{setRaw(metadataAdapters[format].example);setHint('');}}>Load synthetic example</button><button type="button" disabled={disabled||busy||!raw.trim()||!!material} onClick={prepare}>{onFacts?'Prepare fact draft':'Prepare reviewed notes'}</button></div>
 {error&&<p role="alert" className="pipe-warning">{error}</p>}</details>;
}
