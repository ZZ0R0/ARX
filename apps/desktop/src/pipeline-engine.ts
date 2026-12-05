import {invoke} from "@tauri-apps/api/core";
import type {QueueRank} from "./review-queue";
import type { Snapshot, Service } from "./workbench";
import type { GraphSnapshot, Investigation } from "./graph-api";
import {deriveAdvice} from "./context-intelligence";
import type {NativeReview} from "./native-review";
import type {Advice} from "./context-intelligence";
import type {AccessSnapshot} from "./assessment";

export const lanes = ["Scope & inventory", "Service assessment", "Identity & access", "Evidence & findings", "Delivery"] as const;
export type StepState = "observed" | "ready" | "in_progress" | "blocked" | "completed" | "inconclusive" | "skipped" | "planned" | "stale";
export type Step = { id: string; key: string; hostId: string | null; lane: number; title: string; description: string; facts: string[]; requirements: string[]; guide: string[]; reference: string; state: StepState; task?: Investigation; previousTask?: Investigation; waiting: string[]; marker: string; automatic: boolean; rank: QueueRank; advice?: Advice; contextParent?:string };
type Spec = Omit<Step, "state" | "task" | "previousTask" | "waiting" | "marker" | "rank"> & { observed?: boolean; revision: unknown };
const idFor = (host: string | null, key: string) => `${host ?? "workspace"}:${key}`;
const serviceKey = (s: Service) => `${s.transport}:${s.port}`;
const clean = (s: string) => s.trim().toLowerCase();
export const terminal = (s: StepState) => s === "observed" || s === "completed" || s === "skipped";
const serviceGuide = (s: Service): {guide:string[];reference:string} => {
  const name=clean(s.name);
  if (["http","https","http-alt","https-alt","http-proxy"].includes(name)) return {guide:["Map the application boundary and the observed HTTP/TLS configuration.","Record the authentication and authorization policy using authorized test accounts.","Capture a reproducible observation and distinguish expected behavior from a confirmed finding."],reference:"OWASP Web Security Testing Guide; RFC 9110"};
  if (["ftp","ftps","sftp","ssh"].includes(name)) return {guide:["Identify the transfer or remote administration protocol and its encryption policy.","Document the intended access boundary and observed account or directory metadata.","Record the source and uncertainty of any identity discovered; do not infer valid credentials."],reference:"RFC 959; RFC 4217; RFC 4251"};
  if (["smtp","submission","smtps","imap","imaps","pop3","pop3s"].includes(name)) return {guide:["Identify the submission, relay or mailbox role.","Record transport protection and documented authentication policy.","Separate observed account identifiers from verified mailbox access."],reference:"RFC 5321; RFC 6409; RFC 9051"};
  if (["smb","microsoft-ds","netbios-ssn","ldap","ldaps","kerberos","rdp","ms-wbt-server","winrm","wsman"].includes(name)) return {guide:["Document the service role, security configuration and domain boundary.","Record observed share, directory or access permissions and their source.","Keep identity relationships separate from verified effective access."],reference:"Microsoft Open Specifications; RFC 4511; RFC 4120"};
  if (["mysql","postgresql","ms-sql-s","oracle","oracle-tns","redis","mongodb"].includes(name)) return {guide:["Identify the database role, product and version.","Document intended network exposure, authentication and least-privilege policy.","Record independently verified privileges, without storing secrets in observations."],reference:"Vendor security and administration documentation"};
  return {guide:["Confirm the service protocol rather than relying on a port number alone.","Record product, version, intended exposure and access policy.","Preserve the observation source and limitations."],reference:"NIST SP 800-115; vendor documentation"};
};
const stableList = (values: string[]) => [...values].sort();
export async function buildPipeline(snapshot: Snapshot, graph: GraphSnapshot, review?:NativeReview, access?:AccessSnapshot): Promise<Step[]> {
  const specs: Spec[]=[];
  const add=(hostId:string|null,key:string,lane:number,title:string,description:string,facts:string[],requirements:string[],guide:string[],reference:string,revision:unknown,observed=false) => {
    const id=idFor(hostId,key);specs.push({id,key,hostId,lane,title,description,facts,requirements,guide,reference,revision,automatic:observed,observed});return id;
  };
  const reviews:string[]=[];
  for(const h of snapshot.hosts){
    const host=h.id, services=snapshot.services.filter(s=>s.host_id===host).sort((a,b)=>serviceKey(a).localeCompare(serviceKey(b)));
    const entities=graph.entities.filter(e=>!e.archived&&e.data.host_id===host&&e.data.confidence!=="hypothesis");
    const identities=entities.filter(e=>e.data.kind==="identity");
    const sessions=entities.filter(e=>e.data.kind==="session");
    const scope=add(host,"scope",0,"Machine registered","A host is declared in the local assessment. This does not establish legal authorization.",[h.address,h.label||"No label",h.os||"OS unknown"],[],["Confirm the authorized scope before testing."],"Rules of engagement",[h.address],true);
    const inventory=add(host,"inventory",0,"Service inventory","Use an existing scan or manual service observations. A recorded inventory is not proof of exhaustive coverage.",services.map(s=>`${s.port}/${s.transport} · ${s.name||"unknown"} · ${s.state}`),[scope],["Import Nmap XML or record observed endpoints in Inventory.","If no endpoints were observed, record the scope and limitations of the inventory review."],"Nmap XML reference",[h.address,services.map(s=>[serviceKey(s),s.state,s.name])],services.length>0);
    const branches:string[]=[];
    if(!h.os.trim()) branches.push(add(host,"platform",1,"Resolve platform","The operating system has not been recorded.",[h.address,"OS unknown"],[scope],["Record a supported platform observation or explain why it remains unknown."],"NIST SP 800-115",[h.os]));
    for(const s of services.filter(s=>s.state!=="closed"&&s.state!=="closed|filtered")){
      const doc=serviceGuide(s), facts=[`${s.port}/${s.transport} · ${s.name||"unknown protocol"}`,`${s.product||"Unknown product"} ${s.version||"unknown version"}`,`State: ${s.state} · Source: ${s.source}`];
      branches.push(add(host,`service:${serviceKey(s)}`,1,`${s.name||"Unknown service"} · ${s.port}/${s.transport}`,"Review this endpoint using the recorded fingerprint. An open port alone does not establish a vulnerability.",facts,[inventory],doc.guide,doc.reference,[s.name,s.product,s.version,s.state,s.source]));
    }
    if(identities.length){
      const facts=identities.map(e=>`${e.data.label} (${e.data.confidence}; ${e.data.endpoint??"host-wide, endpoint unspecified"}) — ${e.data.provenance}`);
      const endpoints=services.filter(s=>s.state==="open").map(s=>`${s.name||"unknown"} ${s.port}/${s.transport}`);
      branches.push(add(host,"identity-scope",2,"Correlate observed identities","New identity observations open an independent host-level scope review. Listed services are inventory only, not inferred associations. A username does not establish authentication or account reuse.",[...facts,...endpoints.map(x=>`Inventory endpoint (association not inferred): ${x}`)],[inventory],["Establish the identity's source, scope and domain.","Review which recorded services actually use that identity namespace.","Document verified relationships and unknowns in the knowledge graph."],"NIST SP 800-53 AC family",[stableList(identities.map(e=>`${e.id}:${e.revision}`)),stableList(endpoints)]));
    }
    for(const e of entities.filter(e=>["application","share","configuration","domain"].includes(e.data.kind))){
      const topic=e.data.kind;
      const guide=topic==="application"?["Establish the application boundary and the service that exposes it.","Record the application role, access policy and observations supporting any finding."]:
        topic==="share"?["Document the share location, intended audience and access restrictions.","Record effective permissions observed in an authorized context and preserve their provenance."]:
        topic==="domain"?["Confirm the observed naming context and distinguish local and domain identities.","Record verified relationships without assuming domain membership or access."]:
        ["Record the configuration setting, affected resource and expected policy.","Compare the observed setting against the documented baseline and record the impact if verified."];
      branches.push(add(host,`entity:${e.id}`,2,`Review ${topic}: ${e.data.label}`,"A structured observation created a new branch of the assessment.",[e.data.label,e.data.endpoint??"Host-wide, endpoint unspecified",e.data.notes,e.data.provenance].filter(Boolean),[scope],guide,"Vendor documentation; NIST SP 800-115",[e.id,e.revision,e.data.confidence]));
    }
    for(const e of sessions){
      const record=access?.sessions.find(x=>x.id===e.id&&x.data.host_id===host);
      const permissions=record?access!.permissions.filter(p=>p.data.session_id===record.id):[];
      const status=record?(record.closed_at?"Closed record":"Open record"):"No registered access record";
      const facts=[e.data.label,e.data.provenance,h.os||"OS unknown",status,...(record?[record.data.principal||"Principal unknown",record.data.platform||"Platform unknown"]:[]),...permissions.map(p=>`${p.data.resource} · ${p.data.permission} · ${p.data.outcome} — ${p.data.provenance}`)];
      branches.push(add(host,`session:${e.id}`,2,`Review access context: ${e.data.label}`,"Review the recorded access boundary. A record is not a live connection or proof of privileges.",facts,[scope],["Open Access contexts and review the recorded platform and principal.","Review explicitly observed permissions, including denied or unknown outcomes.","Summarize access boundaries and link relevant evidence."],"NIST SP 800-53 AC-6",[e.id,e.revision,h.os,record??null,permissions]));
    }
    // Rules are evaluated against the current host and graph, not historical labels alone.
    for (const a of deriveAdvice(snapshot,graph,host,review)) {
      const service=idFor(host,`service:${a.endpoint}`);
      // A fingerprint review can begin from the inventory; other recommendations are
      // independent from the generic service review, so it need not be clicked first.
      const prereqs=[inventory];
      if(!specs.some(x=>x.id===service))continue;
      branches.push(add(host,a.id,a.ruleId==="smtp-identity"?2:1,`${a.title} · ${a.endpoint.replace(":","/")}`,a.reason,a.facts,prereqs,a.course.method,a.course.source,a.basis));
      specs[specs.length-1].advice=a;
      specs[specs.length-1].contextParent=service;
    }
    for(const relation of review?.relations??[]){
      if(relation.source_host!==host)continue;
      branches.push(add(host,`relation-review:${relation.id}`,2,"Review recorded inter-machine relationship","Reconcile the explicit relationship and its evidence. A link does not establish access to either machine.",relation.facts,[scope],["Confirm the relationship type and its recorded source.","Record the evidence and any uncertainty about the dependency.","Keep observed relationships separate from verified access and scope."],"NIST SP 800-115; assessment scope",relation.basis));
    }
    const hostFindings=snapshot.findings.filter(f=>f.host_id===host).sort((a,b)=>a.id-b.id);
    const findingFacts=hostFindings.map(f=>`${f.severity}: ${f.title}`);
    const requirements=[inventory,...branches];
    reviews.push(add(host,"triage",3,"Review evidence & findings","Reconcile the investigation outcomes and confirm what is supported. A review may legitimately produce no findings.",findingFacts.length?findingFacts:["No validated finding recorded"],requirements,["Review completed and skipped steps, including the reasons for any exclusions.","Check that confirmed findings have supporting evidence and remediation.","Record residual uncertainty and explicitly state if no finding was confirmed."],"NIST SP 800-115",[requirements,hostFindings.map(f=>[f.id,f.title,f.severity,f.evidence,f.remediation]),snapshot.observations.filter(o=>o.host_id===host).map(o=>o.id).sort((a,b)=>a-b)]));
  }
  if(reviews.length) add(null,"report",4,"Review report & deliver","Review the assessment report after every machine's evidence and findings have been reviewed.",[`${snapshot.hosts.length} registered machines`,`${snapshot.findings.length} recorded findings`],reviews,["Open Report Studio and review scope, methodology, evidence and remediation.","Remove secrets and unsupported claims before exporting.","Record the final review outcome; export is a separate explicit action."],"Assessment reporting checklist",[stableList(reviews),snapshot.findings.map(f=>f.id)]);
  // Rust owns lifecycle, prerequisite validation, legacy markers and ordering. The UI supplies documentary node descriptions only.
  type NativeStep={id:string;marker:string;state:StepState;waiting:string[];task_id:number|null;previous_task_id:number|null;rank:QueueRank};
  const nodes=specs.map(s=>({id:s.id,key:s.key,host_id:s.hostId,requirements:s.requirements,revision_json:JSON.stringify(s.revision)??"null",observed:!!s.observed,priority:s.advice?.priority??(s.key==="inventory"?100:40)}));
  const history=graph.investigations.filter(i=>i.notes.startsWith("[ARX-PIPELINE:v1:")).map(i=>({id:i.id,host_id:i.host_id,marker:i.notes.split("\n",1)[0],status:i.status,result:i.result}));
  const response=await invoke<{schema_version:1;steps:NativeStep[]}>("review_workflow",{nodes,history});
  if(response?.schema_version!==1||!Array.isArray(response.steps)||response.steps.length!==specs.length)throw new Error("Unsupported native workflow projection");
  const tasks=new Map(graph.investigations.map(t=>[t.id,t]));
  const states=new Set<StepState>(["observed","ready","in_progress","blocked","completed","inconclusive","skipped","planned","stale"]);
  const orders=new Set<number>();
  const out:Step[]=specs.map((spec,i)=>{
    const n=response.steps[i];
    if(!n||n.id!==spec.id||!states.has(n.state)||typeof n.marker!=="string"||!Array.isArray(n.waiting)||n.waiting.some(id=>!spec.requirements.includes(id))||!n.rank||!Number.isInteger(n.rank.order)||n.rank.order<0||n.rank.order>=specs.length||orders.has(n.rank.order)||!Number.isInteger(n.rank.score)||typeof n.rank.reason!=="string")throw new Error("Invalid native workflow step");
    orders.add(n.rank.order);
    const task=n.task_id===null?undefined:tasks.get(n.task_id),previousTask=n.previous_task_id===null?undefined:tasks.get(n.previous_task_id);
    if((n.task_id!==null&&!task)||(n.previous_task_id!==null&&!previousTask)||(task&&task.host_id!==spec.hostId)||(previousTask&&previousTask.host_id!==spec.hostId))throw new Error("Invalid native review history reference");
    return {...spec,marker:n.marker,state:n.state,waiting:n.waiting,task,previousTask,rank:n.rank};
  });
  return out;
}
export function planNotes(s:Step):string {const text=`${s.marker}\n${s.description}\n\nRecorded context:\n${s.facts.join("\n")}\n\nReview plan:\n${s.guide.join("\n")}\n\nReference: ${s.reference}${s.advice?`\nRule: ${s.advice.ruleId} @ ${s.advice.revision}\nExpected evidence: ${s.advice.expected.join("; ")}\nRelated ATT&CK: ${s.advice.mitre.join(", ") || "None"}`:""}`;const bytes=new TextEncoder().encode(text);return bytes.length<=8192?text:new TextDecoder("utf-8",{fatal:false}).decode(bytes.slice(0,8188)).replace(/\uFFFD$/,"" );}
