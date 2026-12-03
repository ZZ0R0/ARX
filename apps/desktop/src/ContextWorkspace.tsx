import {useEffect,useRef,useState} from "react";
import type {FormEvent} from "react";
import {invoke} from "@tauri-apps/api/core";
import type {Snapshot} from "./workbench";
import {graphApi} from "./graph-api";
import type {GraphEntity} from "./graph-api";
import {runtimeError} from "./runtime";

type SessionInput={host_id:string;identity_id:string|null;label:string;platform:string;principal:string;provenance:string};
type Session={id:string;data:SessionInput;opened_at:string;closed_at:string|null};
type PermissionInput={session_id:string;resource:string;permission:string;outcome:string;provenance:string};
type Permission={id:number;data:PermissionInput;created_at:string};
type Check={id:string;host_id:string;subject:string;title:string;status:string;present:string[];missing:string[];reference:string};
type Context={schema_version:number;sessions:Session[];permissions:Permission[];checks:Check[]};
type Props={snapshot:Snapshot;mode:"Sessions"|"Context";selectedHost:string;onChanged:()=>Promise<void>};
const field=(f:FormData,k:string)=>String(f.get(k)??"");
const pretty=(s:string)=>s.replace(/_/g," ");
export function ContextWorkspace({snapshot,mode,selectedHost,onChanged}:Props){
 const workspaceId=snapshot.workspace.id;
 const [ctx,setCtx]=useState<Context|null>(null);
 const [identities,setIdentities]=useState<GraphEntity[]>([]);
 const [host,setHost]=useState(selectedHost);
 const [session,setSession]=useState("");
 const [missingOnly,setMissingOnly]=useState(true);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const lock=useRef(false);const generation=useRef(0);
 const reload=async()=>{
   const ticket=++generation.current;
   const [c,g]=await Promise.all([invoke<Context>("context_snapshot",{workspaceId}),graphApi.snapshot(workspaceId)]);
   if(ticket!==generation.current)return;
   if(c.schema_version!==1||!Array.isArray(c.sessions)||!Array.isArray(c.permissions)||!Array.isArray(c.checks))throw new Error("Unsupported context contract");
   setCtx(c);setIdentities(g.entities.filter(e=>e.data.kind==="identity"&&!e.archived));
   setSession(old=>c.sessions.some(s=>s.id===old)?old:c.sessions[0]?.id??"");
 };
 useEffect(()=>{void reload().catch(e=>setError(runtimeError(e)));return()=>{generation.current++;};},[workspaceId]);
 const run=async(fn:()=>Promise<void>)=>{if(lock.current)return;lock.current=true;setBusy(true);setError("");try{await fn();}catch(e){setError(runtimeError(e));}finally{lock.current=false;setBusy(false);}};
 const submit=(e:FormEvent<HTMLFormElement>,fn:(f:FormData)=>Promise<void>)=>{e.preventDefault();const el=e.currentTarget;const f=new FormData(el);void run(async()=>{await fn(f);el.reset();await reload();await onChanged();});};
 const current=ctx?.sessions.find(s=>s.id===session);
 const checks=ctx?.checks.filter(c=>(!host||c.host_id===host)&&(!missingOnly||c.status!=="complete"))??[];
 return <>{error&&<div className="error" role="alert">{error}</div>}
 <section className="panel"><div className="graph-toolbar"><h2>{mode==="Sessions"?"Recorded access contexts":"Documentation context"}</h2><button disabled={busy} onClick={()=>void run(reload)}>Refresh</button></div><p className="subtle">User-recorded observations only. No live session connection. Do not enter credentials or tokens.</p></section>
 {mode==="Sessions"?<>
 <section className="panel"><h2>Record an access context</h2><form onSubmit={e=>submit(e,async f=>{const input:SessionInput={host_id:field(f,"host"),identity_id:field(f,"identity")||null,label:field(f,"label"),platform:field(f,"platform"),principal:field(f,"principal"),provenance:field(f,"provenance")};setSession(await invoke<string>("record_session",{workspaceId,input}));})}>
 <label>Host<select name="host" required defaultValue={selectedHost||snapshot.hosts[0]?.id||""}><option value="" disabled>Select host</option>{snapshot.hosts.map(h=><option key={h.id} value={h.id}>{h.address} — {h.label}</option>)}</select></label>
 <label>Related identity<select name="identity"><option value="">Not linked</option>{identities.map(i=><option key={i.id} value={i.id}>{i.data.label} ({i.data.confidence})</option>)}</select></label>
 <label>Label<input name="label" required maxLength={200} placeholder="Session label"/></label><label>Platform<input name="platform" maxLength={200} placeholder="Observed OS / platform"/></label><label>Principal<input name="principal" maxLength={200} placeholder="Account name, not password"/></label><label>Provenance<textarea name="provenance" maxLength={2048} required placeholder="How was this context observed?"/></label><button disabled={busy||!snapshot.hosts.length}>Record session</button></form></section>
 <section className="panel"><h2>Session register</h2><div className="scroll"><table><thead><tr><th>Session</th><th>Host</th><th>Principal</th><th>Status</th></tr></thead><tbody>{ctx?.sessions.map(s=><tr key={s.id} className={s.id===session?"selected":""}><td><button className="link" onClick={()=>setSession(s.id)}>{s.data.label}</button></td><td>{snapshot.hosts.find(h=>h.id===s.data.host_id)?.address}</td><td>{s.data.principal||"Unknown"}</td><td>{s.closed_at?"Closed":"Open record"}</td></tr>)}</tbody></table></div>{!ctx?.sessions.length&&<p>No access contexts recorded.</p>}</section>
 {current&&<><section className="panel"><h2>{current.data.label}</h2><p>{current.data.platform||"Unknown platform"} · {current.data.principal||"Unknown principal"}</p><p>{current.data.provenance}</p><p className="subtle">Recorded {current.opened_at}{current.closed_at?` · Closed ${current.closed_at}`:""}</p><button disabled={busy||!!current.closed_at} onClick={()=>void run(async()=>{await invoke("close_session",{workspaceId,id:current.id});await reload();await onChanged();})}>Close record</button></section>
 <section className="panel"><h2>Permission observations</h2><form key={current.id} onSubmit={e=>submit(e,async f=>{const input:PermissionInput={session_id:current.id,resource:field(f,"resource"),permission:field(f,"permission"),outcome:field(f,"outcome"),provenance:field(f,"provenance")};await invoke("record_permission",{workspaceId,input});})}><label>Resource<input name="resource" maxLength={500} required/></label><label>Permission<input name="permission" maxLength={200} required/></label><label>Observed outcome<select name="outcome"><option value="unknown">Unknown</option><option value="allowed">Allowed</option><option value="denied">Denied</option></select></label><label>Provenance<textarea name="provenance" maxLength={2048} required/></label><button disabled={busy}>Record observation</button></form>{ctx?.permissions.filter(p=>p.data.session_id===current.id).map(p=><article key={p.id} className="record"><strong>{p.data.resource} — {p.data.permission} ({p.data.outcome})</strong><p>{p.data.provenance}</p><small>{p.created_at}</small></article>)}</section></>}
 </>:<section className="panel"><h2>Context checks</h2><div className="inline"><select aria-label="Filter by host" value={host} onChange={e=>setHost(e.target.value)}><option value="">All hosts</option>{snapshot.hosts.map(h=><option key={h.id} value={h.id}>{h.address}</option>)}</select><label><input type="checkbox" checked={missingOnly} onChange={e=>setMissingOnly(e.target.checked)}/> Missing information only</label></div><p className="subtle">These rules evaluate the completeness of records. They do not validate security or infer access. Complete means every listed field has a recorded value.</p>{checks.map(c=><article className="record" key={c.id}><strong>{c.title} — {c.subject}</strong><p className="subtle">{snapshot.hosts.find(h=>h.id===c.host_id)?.address} · {pretty(c.status)}</p><p>Recorded: {c.present.map(pretty).join(", ")||"None"}</p><p>Missing: {c.missing.map(pretty).join(", ")||"None"}</p><p>Reference: {c.reference}</p></article>)}{!checks.length&&<p>No checks matching the filter.</p>}</section>}
 </>;
}
