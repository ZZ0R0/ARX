import { invoke } from "@tauri-apps/api/core";
import {api} from "./workbench";
import {graphApi} from "./graph-api";
import {buildPipeline,planNotes} from "./pipeline-engine";

export type DemoKind = "web" | "internal" | "mail" | "resources";
export const demoChoices = [
  {id:"web" as const,title:"Web perimeter",description:"Two services, a partial fingerprint, an observed account identifier and a completed service review."},
  {id:"internal" as const,title:"Internal Windows lab",description:"Directory and file services, a recorded identity and a simulated access context; permission review remains open."},
  {id:"resources" as const,title:"Resource evidence correlation",description:"Two independent hosts, SMB and NFS resources, and different observed and hypothetical facts."},
  {id:"mail" as const,title:"Mail & naming context",description:"FTP, SMTP submission and DNS; a synthetic identity observation with an explicit missing domain parameter."},
];
// All inputs are synthetic. No network communication, credentials or live exploitation.
export async function createDemo(kind:DemoKind,onCreated:(id:string)=>void):Promise<string>{
 const title=demoChoices.find(d=>d.id===kind)!.title;
 const ws=await api.create(`DEMO · ${title} · ${new Date().toISOString().slice(0,19)}`);
 onCreated(ws.id); const w=ws.id;
 if(kind==="resources"){
   const a=await api.addHost(w,"192.0.2.40","demo-files-a","Windows (synthetic)");
   const b=await api.addHost(w,"192.0.2.41","demo-files-b","Linux (synthetic)");
   await api.addService(w,{host_id:a.id,transport:"tcp",port:445,name:"microsoft-ds",product:"Example SMB",version:"synthetic",state:"open",source:"manual"});
   await api.addService(w,{host_id:b.id,transport:"tcp",port:2049,name:"nfs",product:"Example NFS",version:"synthetic",state:"open",source:"manual"});
   await graphApi.entity(w,{host_id:a.id,kind:"share",label:"Example resource A",notes:"Resource ownership review; no access established.",confidence:"observed",provenance:"SIMULATED owner inventory A"});
   await graphApi.entity(w,{host_id:b.id,kind:"share",label:"Unverified resource B",notes:"Hypothesis only; no verified resource ownership.",confidence:"hypothesis",provenance:"SIMULATED instructor hypothesis B"});
   await api.observe(w,a.id,"SIMULATED: a resource review should appear for this machine.");
   await api.observe(w,b.id,"SIMULATED: a hypothetical share does not activate the observed-resource rule. Confirm its source before changing confidence.");
   return w;
 }
 const host=await api.addHost(w,kind==="web"?"192.0.2.10":kind==="mail"?"192.0.2.30":"192.0.2.20",kind==="web"?"demo-web":kind==="mail"?"demo-mail":"demo-files",kind==="internal"?"Windows Server (synthetic)":"Linux");
 const addService=(port:number,name:string,product:string,version:string)=>api.addService(w,{host_id:host.id,transport:"tcp",port,name,product,version,state:"open",source:"manual"});
 if(kind==="web"){
   await addService(443,"https","Example web server","1.0 (synthetic)");
   await addService(22,"ssh","Example SSH server","");
   await api.observe(w,host.id,"SIMULATED: Example service inventory supplied by a lab instructor. No scan or connection was performed.");
 }else if(kind==="mail"){
   await addService(21,"ftp","Example FTP server","synthetic");
   await addService(587,"submission","Example mail server","");
   await addService(53,"domain","Example DNS service","synthetic");
   await api.observe(w,host.id,"SIMULATED: an identity label was recorded in the supplied FTP exercise artifact. DNS domain is intentionally unknown; add a structured domain observation to resolve the DNS template.");
 }else{
   await addService(445,"microsoft-ds","Example file server","");
   await addService(389,"ldap","Example directory","synthetic");
   await addService(3389,"rdp","Example remote desktop","");
   await api.observe(w,host.id,"SIMULATED: Directory and file services are part of the example exercise only.");
 }
 const identity=await graphApi.entity(w,{host_id:host.id,kind:"identity",label:kind==="internal"?"demo-auditor":"demo-reader",notes:"Synthetic account identifier; no credential and no claim of actual access.",confidence:"observed",provenance:kind==="mail"?"SIMULATED FTP exercise artifact; no live enumeration":"SIMULATED fixture supplied by ARX"});
 await graphApi.entity(w,{host_id:host.id,kind:kind==="web"?"application":kind==="mail"?"file":"share",label:kind==="web"?"Example portal":kind==="mail"?"Example exercise artifact":"Example share",notes:"Synthetic resource discovered during the example exercise.",confidence:"observed",provenance:"SIMULATED fixture supplied by ARX"});
 if(kind==="internal"){
   const session=await invoke<string>("record_session",{workspaceId:w,input:{host_id:host.id,identity_id:identity,label:"Simulated read-only session",platform:"Windows Server (synthetic)",principal:"demo-auditor",provenance:"SIMULATED fixture; no session connection occurred"}});
   await invoke("record_permission",{workspaceId:w,input:{session_id:session,resource:"Example share",permission:"read",outcome:"allowed",provenance:"SIMULATED permission observation"}});
 }
 // Make a realistic partly completed pipeline through the very same persistence APIs as normal use.
 const snap=await api.snapshot(w),graph=await graphApi.snapshot(w);
 const key=kind==="web"?"service:tcp:443":kind==="mail"?"service:tcp:21":"service:tcp:445";
 const step=buildPipeline(snap,graph).find(s=>s.hostId===host.id&&s.key===key);
 if(!step||step.state!=="ready")throw new Error("Demo service step was not ready");
 await graphApi.investigation(w,{host_id:host.id,title:step.title,notes:planNotes(step)});
 const refreshed=await graphApi.snapshot(w);
 const task=refreshed.investigations.find(i=>i.host_id===host.id&&i.notes.startsWith(step.marker+"\n"));
 if(!task)throw new Error("Demo investigation was not stored");
 await graphApi.update(w,task.id,"completed","SIMULATED outcome: service role and intended policy documented. No real vulnerability or access was validated.");
 await invoke("evidence_attach",{workspaceId:w,input:{host_id:host.id,investigation_id:task.id,name:"SIMULATED-service-review.txt",note:"Generated synthetic training evidence, not a scan or live observation",content:Array.from(new TextEncoder().encode("ARX DEMO ONLY\nThis text is fabricated to demonstrate evidence linkage.\nNo network connection occurred.\n"))}});
 return w;
}
