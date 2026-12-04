import {useRef,useState} from 'react';
import {invoke} from '@tauri-apps/api/core';
import {runtimeError} from './runtime';
import {metadataFactTsv,summarizeMetadata,metadataAdapters} from './metadata-facts';
import type {MetadataFormat} from './metadata-facts';

const MAX_PUBLIC_INPUT=16384;
export function MetadataIntake({endpoint,disabled,onFacts,onNotes,initialFormat}:{endpoint:string;disabled:boolean;onFacts?:(tsv:string,format:MetadataFormat,provenanceHint?:string)=>void;onNotes?:(notes:string[])=>void;initialFormat?:MetadataFormat}){
 const [format,setFormat]=useState<MetadataFormat>(initialFormat??'http'),[raw,setRaw]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const [material,setMaterial]=useState(''),[hint,setHint]=useState('');const lock=useRef(false);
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
 const prepare=()=>{
  if(disabled||busy||lock.current)return;
  try{if(onFacts)onFacts(metadataFactTsv(format,endpoint,raw),format,hint||undefined);else if(onNotes)onNotes(summarizeMetadata(format,raw));setRaw('');setHint('');setMaterial('');setError('');}catch(e){setError(e instanceof Error?e.message:'Unable to prepare metadata');}
 };
 return <details className="pipe-detail" open={initialFormat?true:undefined}><summary>Summarize collected metadata</summary>
 <p className="subtle">Local files or excerpts only. No connection is made. Only the reviewed summary is saved as a fact; raw public material, cookies and key comments are not retained by this adapter.</p>
 <label>Format<select disabled={disabled||busy||!!raw||!!material} value={format} onChange={e=>{setFormat(e.target.value as MetadataFormat);setError('');setHint('');}}>{(Object.keys(metadataAdapters) as MetadataFormat[]).map(id=><option key={id} value={id}>{metadataAdapters[id].title}</option>)}</select></label>
 {publicFormat&&!raw&&<details className="pipe-detail" open={initialFormat===format?true:undefined}>
  <summary>{format==='certificate'?'Inspect public PEM certificate':'Inspect OpenSSH public key'}</summary>
  <p className="subtle">{format==='certificate'?'Fixed offline OpenSSL certificate reader; one certificate, not a chain.':'Native SHA-256 fingerprint and structural key metadata; RSA, Ed25519 and NIST ECDSA public keys.'} Never provide a private key. No trust, ownership or endpoint validation is performed.</p>
  <label>Public file<input type="file" accept={format==='certificate'?'.pem,.crt,.cer,text/plain':'.pub,text/plain'} disabled={disabled||busy||!!material} onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)readPublic(f);}}/></label>
  <label>Or paste public material<textarea rows={4} value={material} maxLength={MAX_PUBLIC_INPUT} disabled={disabled||busy} spellCheck={false} onChange={e=>{setMaterial(e.target.value);setError('');}}/></label>
  <button type="button" disabled={disabled||busy||!material.trim()} onClick={()=>void perform(()=>inspect(material))}>{busy?'Inspecting…':'Inspect locally'}</button>
 </details>}
 <label>Read an existing summary<input type="file" accept=".txt,.log,text/plain" disabled={disabled||busy||!!raw||!!material} onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)readExcerpt(f);}}/></label>
 <label>Metadata summary<textarea rows={5} value={raw} maxLength={metadataAdapters[format].limit} disabled={disabled||busy||!!material} onChange={e=>{setRaw(e.target.value);setHint('');setError('');}} spellCheck={false} placeholder={metadataAdapters[format].example}/></label>
 {hint&&<p className="subtle">Computed locally. Confirm the original collection source before recording the fact.</p>}
 <div className="intake-actions"><button type="button" className="quiet-action" disabled={disabled||busy||!!raw||!!material} onClick={()=>{setRaw(metadataAdapters[format].example);setHint('');}}>Load synthetic example</button><button type="button" disabled={disabled||busy||!raw.trim()||!!material} onClick={prepare}>{onFacts?'Prepare fact draft':'Prepare reviewed notes'}</button></div>
 {error&&<p role="alert" className="pipe-warning">{error}</p>}</details>;
}
