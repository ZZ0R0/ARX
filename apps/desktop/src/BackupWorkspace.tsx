import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { runtimeError } from "./runtime";

interface Audit { schema_version:number; workspace_count:number; evidence_count:number; evidence_bytes:number }
interface Receipt { path:string; sha256:string; bytes:number; audit:Audit }
export function BackupWorkspace({workspaceId,workspaceName}:{workspaceId?:string;workspaceName?:string}) {
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [audit,setAudit]=useState<Audit|null>(null);
  const [receipts,setReceipts]=useState<Receipt[]>([]);
  async function run(task:()=>Promise<void>){
    if(busy)return;setBusy(true);setError("");
    try{await task();}catch(e){setError(runtimeError(e));}finally{setBusy(false);}
  }
  const create=(id:string|null)=>run(async()=>{
    const result=await invoke<Receipt>("backup_create",{workspaceId:id});
    setReceipts(previous=>[result,...previous]);
  });
  return <>
    <div className="pagehead"><div><div className="eyebrow">LOCAL STORAGE / BACKUPS</div><h1>Backup & recovery</h1></div></div>
    <section className="panel"><h2>Portable snapshots</h2>
      <p>Export an independent SQLite database with its full observation history, references and evidence. The active database is not modified.</p>
      <p className="subtle">Snapshots contain plaintext assessment data, except the isolated encrypted private note. Store and transfer them securely. The backup directory is private on Linux.</p>
      {error&&<div className="error" role="alert">{error}</div>}
      <div className="inline"><button disabled={busy} onClick={()=>void create(null)}>Back up all workspaces</button>
      <button disabled={busy||!workspaceId} onClick={()=>void create(workspaceId??null)}>Export {workspaceName||"selected workspace"}</button></div>
      {receipts.map(r=><article className="record" key={r.path}><strong>Verified snapshot</strong><p style={{overflowWrap:"anywhere"}}>{r.path}</p><p>{r.audit.workspace_count} workspace(s) · {r.audit.evidence_count} evidence files · {r.bytes.toLocaleString()} bytes</p><p style={{overflowWrap:"anywhere"}}>SHA-256: <code>{r.sha256}</code></p></article>)}
    </section>
    <section className="panel"><h2>Database integrity</h2><p>Checks the database schema, SQLite integrity, foreign keys and stored evidence digests. Encrypted private notes are copied as ciphertext; their authentication requires the original passphrase.</p>
      <button disabled={busy} onClick={()=>void run(async()=>setAudit(await invoke<Audit>("backup_audit")))}>Audit local database</button>
      {audit&&<article className="record"><strong>Integrity checks passed</strong><p>Schema {audit.schema_version} · {audit.workspace_count} workspace(s) · {audit.evidence_count} evidence files · {audit.evidence_bytes.toLocaleString()} evidence bytes</p></article>}
    </section>
    <section className="panel"><h2>Recovery</h2><p>Use the CLI to verify or recover a standalone snapshot into a new database file. Recovery never replaces the live database.</p><pre>arx backup verify FILE{"\n"}arx backup recover FILE DEST</pre></section>
  </>;
}
