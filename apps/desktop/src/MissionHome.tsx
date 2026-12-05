import {SystemdReview} from "./SystemdReview";
import {LocalPackageInventory} from "./LocalPackageInventory";
import {LocalEnvironment} from "./LocalEnvironment";
import {useState} from "react";
import type {Snapshot,Workspace} from "./workbench";
import {demoChoices} from "./pipeline-demo";
import type {DemoKind} from "./pipeline-demo";

type Props={workspaces:Workspace[];snapshot:Snapshot|null;busy:boolean;onNew:()=>void;onContinue:()=>void;onOpen:(id:string)=>void;onDemo:(kind:DemoKind)=>void};
export function MissionHome({workspaces,snapshot,busy,onNew,onContinue,onOpen,onDemo}:Props){
 const [examples,setExamples]=useState(false);
 const others=workspaces.filter(w=>w.id!==snapshot?.workspace.id);
 return <div className="mission-home">
  <div className="home-intro"><span className="arx-mark big" aria-hidden="true">A</span><h1>{snapshot?"Your workspace.":"Start an assessment."}</h1><p>{snapshot?"Pick up where you left off, or start something new.":"Keep your discoveries, next steps and evidence in one place."}</p></div>
  {snapshot?<section className="resume-card"><div><small>Current assessment</small><h2>{snapshot.workspace.name}</h2><p>{snapshot.hosts.length} {snapshot.hosts.length===1?"machine":"machines"} · {snapshot.services.length} services</p></div><button className="primary" disabled={busy} onClick={onContinue}>Continue investigation <span aria-hidden="true">→</span></button></section>:null}
  <div className="home-actions"><button className={snapshot?"secondary-action":"primary"} disabled={busy} onClick={onNew}>New assessment</button><button className="quiet-action" disabled={busy} onClick={()=>setExamples(v=>!v)} aria-expanded={examples}>{examples?"Hide examples":"Try an example"}</button></div>
  {others.length>0&&<section className="home-recent"><h2>Other assessments</h2>{others.map(ws=><button key={ws.id} className="home-recent-row" disabled={busy} onClick={()=>onOpen(ws.id)}><span>{ws.name}</span><small>{ws.created_at.slice(0,10)}</small><span aria-hidden="true">›</span></button>)}</section>}
  {examples&&<section className="home-recent"><h2>Example assessments</h2><p className="subtle">Fictional data, stored in a separate local assessment. No network activity.</p>{demoChoices.map(d=><button className="home-recent-row example-row" key={d.id} disabled={busy} onClick={()=>onDemo(d.id)}><span><strong>{d.title}</strong><small>{d.description}</small></span><span aria-hidden="true">›</span></button>)}</section>}
  <LocalEnvironment/>
  <LocalPackageInventory/>
  <SystemdReview local/>
 </div>;
}
