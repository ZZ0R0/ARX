import {useEffect,useMemo,useRef,useState} from 'react';
import {invoke} from '@tauri-apps/api/core';
import {readLocalPackages,compareLocalPackages,MAX_LOCAL_INVENTORY_BYTES} from './local-package-inventory';
import type {LocalPackage} from './local-package-inventory';
import {DebianMaintenance} from './DebianMaintenance';
import {runtimeError} from './runtime';
type Source={raw:string;rows:LocalPackage[];digest:string;label:string};
async function source(raw:string,label:string):Promise<Source>{
 const rows=readLocalPackages(raw);const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw));
 return {raw,rows,label,digest:Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')};
}
export function LocalPackageInventory(){
 const [current,setCurrent]=useState<Source|null>(null),[baseline,setBaseline]=useState<Source|null>(null),[approved,setApproved]=useState(false),[comparable,setComparable]=useState(false),[busy,setBusy]=useState(false),[query,setQuery]=useState(''),[onlyChanges,setOnlyChanges]=useState(true),[offset,setOffset]=useState(0),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const generation=useRef(0),lock=useRef(false);useEffect(()=>()=>{generation.current++;},[]);
 const run=async(fn:(ticket:number)=>Promise<void>)=>{if(lock.current)return;lock.current=true;const ticket=++generation.current;setBusy(true);setError('');setNotice('');try{await fn(ticket);}catch(e){if(ticket===generation.current)setError(runtimeError(e));}finally{lock.current=false;if(ticket===generation.current)setBusy(false);}};
 const collect=()=>void run(async ticket=>{setCurrent(null);setComparable(false);setOffset(0);const raw=await invoke<string>('local_package_inventory',{approved});const result=await source(raw,'Local dpkg database · '+new Date().toISOString());if(ticket===generation.current)setCurrent(result);});
 const load=(f:File)=>void run(async ticket=>{setBaseline(null);setComparable(false);setOffset(0);if(!f.size||f.size>MAX_LOCAL_INVENTORY_BYTES)throw new Error('Choose a local baseline up to 4 MiB.');const bytes=await f.arrayBuffer();const result=await source(new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes),f.name);if(ticket===generation.current)setBaseline(result);});
 const changes=useMemo(()=>baseline&&current&&comparable?compareLocalPackages(baseline.rows,current.rows):null,[baseline,current,comparable]);
 const rows=useMemo(()=>{const q=query.trim().toLowerCase();return (changes??current?.rows.map(r=>({key:`${r.name}:${r.arch}`,kind:'current' as const,after:r,before:undefined,order:undefined}))??[]).filter(r=>(!changes||!onlyChanges||r.kind!=='equal')&&r.key.includes(q));},[current,changes,onlyChanges,query]);
 const counts=useMemo(()=>{const c=new Map<string,number>();for(const row of changes??[])c.set(row.kind,(c.get(row.kind)??0)+1);return c;},[changes]);
 const copy=()=>void run(async ticket=>{if(!current)return;await navigator.clipboard.writeText(current.raw);if(ticket===generation.current)setNotice('Inventory copied. Save as a local UTF-8 TSV baseline if needed.');});
 return <details className="home-recent"><summary>Local Debian package inventory</summary>
 <p className="subtle">Read-only inventory of the computer running ARX. This is not a mission machine inventory. No network, elevated privileges, package changes or automatic storage. Only package name, architecture, status, version and source-package coordinates are read.</p>
 <label><input type="checkbox" checked={approved} disabled={busy} onChange={e=>setApproved(e.target.checked)}/> Collect the local package database.</label>
 <button disabled={!approved||busy} onClick={collect}>{busy?'Working…':'Collect installed packages'}</button>
 {current&&<><p style={{overflowWrap:'anywhere'}}>{current.label} · {current.rows.length} installed packages · SHA-256 {current.digest}</p><button disabled={busy} onClick={copy}>Copy raw inventory as TSV</button></>}
 <label>Earlier local baseline (optional)<input type="file" accept=".tsv,.txt,text/plain" disabled={busy} onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)load(f);}}/></label>
 {baseline&&<p style={{overflowWrap:'anywhere'}}>{baseline.label} · {baseline.rows.length} installed packages · SHA-256 {baseline.digest}</p>}
 {baseline&&current&&<label><input type="checkbox" checked={comparable} disabled={busy} onChange={e=>{setComparable(e.target.checked);setOffset(0);}}/> Both inventories describe the same local computer and package database scope.</label>}
 {changes&&<><p>Equal strings: {counts.get('equal')??0} · Different strings: {counts.get('different')??0} · Earlier only: {counts.get('earlier-only')??0} · Later only: {counts.get('later-only')??0}</p><label><input type="checkbox" checked={onlyChanges} onChange={e=>{setOnlyChanges(e.target.checked);setOffset(0);}}/> Hide equal version strings</label></>}
 {error&&<p role="alert" className="error">{error}</p>}{notice&&<p role="status">{notice}</p>}
 {current&&<><label>Filter by package or architecture<input value={query} maxLength={200} onChange={e=>{setQuery(e.target.value);setOffset(0);}}/></label><p>{rows.length} matching declarations</p>{rows.slice(offset,offset+30).map(r=><div className="home-recent-row" key={r.key}><span><strong>{r.key}</strong><small>{changes?`${r.before?.version??'—'} → `:''}{r.after?.version??'—'}</small></span><small>{r.kind==='current'?'Installed':r.kind==='different'?r.order===0?'Different strings; equal precedence':(r.order??0)>0?'Later release precedence':'Earlier release precedence':r.kind}</small></div>)}<div className="reference-page"><button disabled={offset===0||busy} onClick={()=>setOffset(o=>Math.max(0,o-30))}>Previous</button><span>Page {Math.floor(offset/30)+1}</span><button disabled={offset+30>=rows.length||busy} onClick={()=>setOffset(o=>o+30)}>Next</button></div></>}
 {current&&<DebianMaintenance key={current.digest} rows={current.rows} inventoryDigest={current.digest}/>}
 <p className="subtle">Version ordering is not patch-state verification. A package absent from a declaration is not proof of removal. The original TSV may contain package inventory details; keep it private.</p></details>;
}
