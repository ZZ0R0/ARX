import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { api } from "./workbench";
import type { Host, Snapshot, Workspace } from "./workbench";
import { runtimeError } from "./runtime";
import "./App.css";
import { LibraryWorkspace } from "./LibraryWorkspace";
import { ContextWorkspace } from "./ContextWorkspace";
import { BackupWorkspace } from "./BackupWorkspace";
import { GraphWorkspace } from "./GraphWorkspace";

type View = "Inventory" | "Topology" | "Knowledge" | "Investigations" | "Library" | "Evidence" | "Sessions" | "Context" | "Review" | "Findings" | "Timeline" | "Report" | "Backups";
const views:View[]=["Inventory","Topology","Knowledge","Investigations","Library","Evidence","Sessions","Context","Review","Findings","Timeline","Report","Backups"];
const field=(f:FormData,k:string)=>String(f.get(k)??"");
export default function App(){
  const [workspaces,setWorkspaces]=useState<Workspace[]>([]);
  const [snapshot,setSnapshot]=useState<Snapshot|null>(null);
  const [selected,setSelected]=useState("");
  const [view,setView]=useState<View>("Inventory");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [report,setReport]=useState("");
  const lock=useRef(false);
  const file=useRef<HTMLInputElement>(null);
  const host=snapshot?.hosts.find(h=>h.id===selected);
  const w=snapshot?.workspace.id;
  const run=async(fn:()=>Promise<void>)=>{
    if(lock.current)return;lock.current=true;setBusy(true);setError("");setNotice("");
    try{await fn();}catch(e){setError(runtimeError(e));}finally{lock.current=false;setBusy(false);}
  };
  useEffect(()=>{let active=true;api.list().then(v=>{if(active)setWorkspaces(v);},e=>{if(active)setError(runtimeError(e));});return()=>{active=false;};},[]);
  const open=async(id:string)=>{const s=await api.snapshot(id);setSnapshot(s);setSelected(s.hosts[0]?.id??"");setView("Inventory");setReport("");};
  const refresh=async()=>{if(w){setSnapshot(await api.snapshot(w));setReport("");}};
  const form=(e:FormEvent<HTMLFormElement>,action:(f:FormData)=>Promise<void>,reset=true)=>{e.preventDefault();const element=e.currentTarget;const f=new FormData(element);void run(async()=>{await action(f);if(reset)element.reset();});};
  const choose=(h:Host)=>{setSelected(h.id);setView("Inventory");};
  return <main className="workbench">
    <header className="top"><div className="brand">ARX <small>WORKBENCH</small></div><div className="crumb">Local assessment / {snapshot?.workspace.name??"Select a workspace"}</div><span className="offline">LOCAL / OFFLINE</span></header>
    <aside className="sidebar"><h2>WORKSPACES</h2><form onSubmit={e=>form(e,async f=>{const ws=await api.create(field(f,"name"));setWorkspaces(await api.list());await open(ws.id);})}><input aria-label="Workspace name" name="name" placeholder="New workspace" maxLength={200} required/><button disabled={busy}>Create workspace</button></form>
      <div className="workspace-list">{workspaces.map(ws=><button key={ws.id} className={w===ws.id?"active":""} disabled={busy} onClick={()=>void run(()=>open(ws.id))}>{ws.name}</button>)}</div>
      <h2>ASSESSMENT</h2>{views.map(v=><button key={v} disabled={(!w&&v!=="Backups")||busy} className={view===v?"nav active":"nav"} onClick={()=>setView(v)}>{v}</button>)}
      <p className="subtle">No network execution. Record authorized assessments only.</p>
    </aside>
    <section className="content" aria-busy={busy}>
      {error&&<div role="alert" className="error">{error}</div>}{notice&&<div role="status" className="notice">{notice}</div>}
      {view==="Backups"?<BackupWorkspace workspaceId={w} workspaceName={snapshot?.workspace.name}/>:!snapshot?<div className="empty"><h1>Start an assessment</h1><p>Create or select a workspace from the sidebar. Your data stays on this device.</p></div>:<>
      <div className="pagehead"><div><div className="eyebrow">ASSESSMENT / {view.toUpperCase()}</div><h1>{snapshot.workspace.name}</h1></div><button disabled={busy} onClick={()=>void run(refresh)}>Refresh</button></div>
      <div className="stats">{[["Hosts",snapshot.hosts.length],["Services",snapshot.services.length],["Observations",snapshot.observations.length],["Findings",snapshot.findings.length]].map(([label,n])=><div key={label}><small>{label}</small><strong>{n}</strong></div>)}</div>
      {view==="Inventory"&&<>
        <section className="panel"><h2>Register an in-scope host</h2><form className="inline" onSubmit={e=>form(e,async f=>{const h=await api.addHost(w!,field(f,"address"),field(f,"label"),field(f,"os"));await refresh();setSelected(h.id);})}><input name="address" placeholder="IPv4 / IPv6" aria-label="IP address" required/><input name="label" placeholder="Label" aria-label="Host label"/><input name="os" placeholder="Operating system" aria-label="Operating system"/><button disabled={busy}>Add host</button></form></section>
        <section className="panel"><h2>Import Nmap XML</h2><p className="subtle">Register the authorized hosts first. Only matching hosts update the inventory. The original XML, including any unmatched hosts, is retained locally.</p><input ref={file} type="file" accept=".xml,text/xml,application/xml" aria-label="Nmap XML file"/><button disabled={busy} onClick={()=>void run(async()=>{const f=file.current?.files?.[0];if(!f)throw new Error("Choose an XML file");if(f.size>8*1024*1024)throw new Error("XML exceeds 8 MiB");const r=await api.import(w!,await f.text());await refresh();setNotice(`Imported ${r.imported_services} service observations for ${r.matched_hosts} hosts; ${r.skipped_hosts} skipped. Artifact #${r.artifact_id}.`);if(file.current)file.current.value="";})}>Import</button></section>
        <section className="panel"><h2>Hosts</h2><div className="scroll"><table><thead><tr><th>Address</th><th>Label</th><th>OS</th><th>Services</th></tr></thead><tbody>{snapshot.hosts.map(h=><tr key={h.id} className={h.id===selected?"selected":""}><td><button className="link" disabled={busy} onClick={()=>choose(h)}>{h.address}</button></td><td>{h.label||"—"}</td><td>{h.os||"Unknown"}</td><td>{snapshot.services.filter(s=>s.host_id===h.id).length}</td></tr>)}</tbody></table></div>{!snapshot.hosts.length&&<p className="subtle">No hosts registered.</p>}</section>
        {host&&<section className="panel"><h2>Services — {host.address}</h2><div className="scroll"><table><thead><tr><th>Endpoint</th><th>Protocol</th><th>Product / version</th><th>State</th><th>Source</th></tr></thead><tbody>{snapshot.services.filter(s=>s.host_id===host.id).map(s=><tr key={`${s.transport}:${s.port}`}><td>{s.port}/{s.transport}</td><td>{s.name||"Unknown"}</td><td>{[s.product,s.version].filter(Boolean).join(" ")||"—"}</td><td>{s.state}</td><td>{s.source}</td></tr>)}</tbody></table></div>
          <h3>Record service observation</h3><form className="inline" onSubmit={e=>form(e,async f=>{await api.addService(w!,{host_id:host.id,port:Number(field(f,"port")),transport:field(f,"transport"),name:field(f,"name"),product:field(f,"product"),version:field(f,"version"),state:field(f,"state"),source:"manual"});await refresh();})}><input name="port" aria-label="Port" placeholder="Port" type="number" min="1" max="65535" required/><select name="transport" aria-label="Transport"><option>tcp</option><option>udp</option><option>sctp</option></select><input name="name" placeholder="Protocol" aria-label="Protocol"/><input name="product" placeholder="Product" aria-label="Product"/><input name="version" placeholder="Version" aria-label="Version"/><select name="state" aria-label="State"><option>open</option><option>closed</option><option>filtered</option><option>unknown</option></select><button disabled={busy}>Record</button></form></section>}
      </>}
      {(view==="Topology"||view==="Knowledge"||view==="Investigations")&&<GraphWorkspace key={snapshot.workspace.id} snapshot={snapshot} mode={view} selectedHost={selected} onHost={setSelected} onChanged={refresh}/>}
      {(view==="Library"||view==="Evidence")&&<LibraryWorkspace key={`${snapshot.workspace.id}:${view}:${view==="Library"?selected:""}`} snapshot={snapshot} mode={view} selectedHost={selected} onChanged={refresh}/>}
      {(view==="Sessions"||view==="Context")&&<ContextWorkspace key={`${snapshot.workspace.id}:${view}`} snapshot={snapshot} mode={view} selectedHost={selected} onChanged={refresh}/>}
      {view==="Review"&&<section className="panel"><h2>Contextual review queue</h2><p className="subtle">Deterministic metadata and documentation checks. These are review suggestions, not confirmed vulnerabilities or executable actions.</p>{snapshot.review_items.map(item=><article className="record" key={item.id}><strong>{item.title}</strong><p className="subtle">{snapshot.hosts.find(h=>h.id===item.host_id)?.address}</p><p>{item.reason}</p><p className="subtle">Reference: {item.reference}</p><button disabled={busy} onClick={()=>{const h=snapshot.hosts.find(h=>h.id===item.host_id);if(h)choose(h);}}>Open host</button></article>)}{!snapshot.review_items.length&&<p>No current metadata review items.</p>}</section>}
      {view==="Findings"&&<section className="panel"><h2>Recorded findings</h2>{snapshot.findings.map(f=><article className="record" key={f.id}><strong>{f.title} <span className="severity">{f.severity}</span></strong><p className="subtle">{snapshot.hosts.find(h=>h.id===f.host_id)?.address} · {f.created_at}</p><p>{f.evidence}</p><h3>Remediation</h3><p>{f.remediation}</p></article>)}{!snapshot.findings.length&&<p>No findings recorded. Select a host to add a manually validated finding.</p>}</section>}
      {view==="Timeline"&&<section className="panel"><h2>Recent activity</h2><p className="subtle">Latest 500 events. Full history remains stored.</p>{snapshot.events.map(e=><article className="event" key={e.id}><time>{e.created_at}</time><strong>{e.kind.replace(/_/g," ")}</strong><span>{e.detail}</span></article>)}</section>}
      {view==="Report"&&<section className="panel"><h2>Report draft</h2><p className="subtle">Contains manually entered information. Review and remove sensitive data before exporting.</p><button disabled={busy} onClick={()=>void run(async()=>setReport(await api.report(w!)))}>Generate Markdown</button>{report&&<><textarea className="report" readOnly value={report} aria-label="Generated report"/><button disabled={busy} onClick={()=>void run(async()=>{await navigator.clipboard.writeText(report);setNotice("Report copied.");})}>Copy Markdown</button></>}</section>}
      </>}
    </section>
    <aside className="inspector"><h2>HOST INSPECTOR</h2>{snapshot&&<select aria-label="Select host" value={selected} disabled={busy} onChange={e=>setSelected(e.target.value)}><option value="">Select a host</option>{snapshot.hosts.map(h=><option key={h.id} value={h.id}>{h.label||h.address}</option>)}</select>}{host?<div key={host.id}><h2 className="address">{host.address}</h2><form onSubmit={e=>form(e,async f=>{await api.updateHost(w!,host.id,field(f,"label"),field(f,"os"));await refresh();},false)}><label>Label<input name="label" defaultValue={host.label}/></label><label>Operating system<input name="os" defaultValue={host.os}/></label><button disabled={busy}>Save metadata</button></form><hr/><h2>Contextual review</h2><button disabled={busy} onClick={()=>setView("Library")}>Browse host references</button>{snapshot?.review_items.filter(r=>r.host_id===host.id).map(r=><article className="record" key={r.id}><strong>{r.title}</strong><p>{r.reason}</p><small>{r.reference}</small></article>)}{!snapshot?.review_items.some(r=>r.host_id===host.id)&&<p className="subtle">No current review items.</p>}<hr/><h2>Observations</h2><form onSubmit={e=>form(e,async f=>{await api.observe(w!,host.id,field(f,"text"));await refresh();})}><textarea name="text" placeholder="Record a fact or result; distinguish uncertainty" aria-label="Observation" required/><button disabled={busy}>Add observation</button></form>{snapshot?.observations.filter(o=>o.host_id===host.id).map(o=><article className="record" key={o.id}><small>{o.created_at}</small><p>{o.text}</p></article>)}<hr/><h2>Manually validated finding</h2><form onSubmit={e=>form(e,async f=>{await api.finding(w!,host.id,field(f,"title"),field(f,"severity"),field(f,"evidence"),field(f,"remediation"));await refresh();})}><input name="title" placeholder="Finding title" aria-label="Finding title" required/><select name="severity" aria-label="Severity">{["info","low","medium","high","critical"].map(s=><option key={s}>{s}</option>)}</select><textarea name="evidence" placeholder="Evidence and impact" aria-label="Evidence" required/><textarea name="remediation" placeholder="Remediation" aria-label="Remediation" required/><button disabled={busy}>Record finding</button></form></div>:<p className="subtle">Select a host to inspect and annotate it.</p>}</aside>
    <footer>{busy?"Working…":"Local SQLite workspace"} <span>ARX 0.1.0 / WORKBENCH-06</span></footer>
  </main>;
}
