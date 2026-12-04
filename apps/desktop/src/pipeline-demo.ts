import {invoke} from "@tauri-apps/api/core";
import {api} from "./workbench";
import {graphApi,entityKinds,relationKinds} from "./graph-api";
import {buildPipeline,planNotes} from "./pipeline-engine";
export type DemoKind=string;
type Entity={key:string;endpoint?:string;metadata_kind?:string;kind:string;label:string;notes:string;confidence:string;provenance:string};
type Service={port:number;transport:string;name:string;product:string;version:string;state:string};
type Host={key:string;address:string;label:string;os:string;services:Service[];entities:Entity[];observations:string[];review?:string;session?:{identity:string;label:string;permission?:{resource:string;permission:string;outcome:string}}};
type ScenarioRelation={source_host:string;source_entity:string;target_host:string;target_entity:string;kind:string;provenance:string};
type Scenario={schema_version:1;id:string;title:string;description:string;hosts:Host[];relations?:ScenarioRelation[]};
const files=import.meta.glob("../../../knowledge/scenarios/*.json",{eager:true,import:"default"}) as Record<string,unknown>;
const text=(v:unknown):v is string=>typeof v==="string"&&v.trim().length>0;
const key=(v:unknown):v is string=>text(v)&&/^[a-z0-9-]+$/.test(v);
const unique=(xs:string[])=>new Set(xs).size===xs.length;
function checked(v:unknown,path:string):Scenario{
 const s=v as Scenario|undefined;
 const fail=()=>{throw new Error(`Invalid synthetic scenario: ${path}`);};
 if(!s||s.schema_version!==1||!key(s.id)||!path.endsWith(`/${s.id}.json`)||!text(s.title)||!text(s.description)||!Array.isArray(s.hosts)||!s.hosts.length||s.hosts.length>32)throw new Error(`Invalid scenario header: ${path}`);
 for(const h of s.hosts){
   if(!h||!key(h.key)||!text(h.label)||!text(h.os)||!/^192\.0\.2\.(?:[1-9]\d?|1\d\d|2[0-4]\d|25[0-4])$/.test(h.address)||!Array.isArray(h.services)||!Array.isArray(h.entities)||!Array.isArray(h.observations)||h.services.length>128||h.entities.length>128||!h.observations.every(x=>text(x)&&x.startsWith("SIMULATED:")))fail();
   for(const e of h.entities)if(!e||!key(e.key)||!entityKinds.some(k=>k===e.kind)||!text(e.label)||!text(e.notes)||!text(e.provenance)||!e.provenance.startsWith("SIMULATED")||!["observed","hypothesis","confirmed"].includes(e.confidence))fail();
   for(const a of h.services)if(!a||!Number.isInteger(a.port)||a.port<1||a.port>65535||!["tcp","udp"].includes(a.transport)||!text(a.name)||typeof a.product!=="string"||typeof a.version!=="string"||!["open","closed","filtered","open|filtered","closed|filtered"].includes(a.state))fail();
   if(!unique(h.entities.map(e=>e.key))||!unique(h.services.map(a=>`${a.transport}:${a.port}`)))fail();
   if(h.entities.some(e=>e.endpoint!==undefined&&!h.services.some(a=>`${a.transport}:${a.port}`===e.endpoint)))fail();
   if(h.entities.some(e=>e.metadata_kind!==undefined&&(!e.endpoint||e.kind!=="other"||!["http","certificate","dns-soa","ssh-fingerprint"].includes(e.metadata_kind))))fail();
   if(h.review&&!h.services.some(a=>`${a.transport}:${a.port}`===h.review&&a.state==="open"))fail();
   if(h.session){const a=h.session;if(!text(a.label)||!h.entities.some(e=>e.key===a.identity&&e.kind==="identity"&&e.confidence!=="hypothesis"))fail();if(a.permission&&(!text(a.permission.resource)||!text(a.permission.permission)||!["allowed","denied","unknown"].includes(a.permission.outcome)))fail();}
 }
 if(!unique(s.hosts.map(h=>h.key))||!unique(s.hosts.map(h=>h.address)))fail();
 if(s.relations!==undefined){if(!Array.isArray(s.relations)||s.relations.length>128)fail();for(const r of s.relations){if(!r||!relationKinds.some(k=>k===r.kind)||!text(r.provenance)||!r.provenance.startsWith("SIMULATED")||!s.hosts.some(h=>h.key===r.source_host&&h.entities.some(e=>e.key===r.source_entity))||!s.hosts.some(h=>h.key===r.target_host&&h.entities.some(e=>e.key===r.target_entity))||r.source_host===r.target_host&&r.source_entity===r.target_entity)fail();}}
 return s;
}
const scenarios=new Map<string,Scenario>();for(const [path,value] of Object.entries(files).sort(([a],[b])=>a.localeCompare(b))){const s=checked(value,path);if(scenarios.has(s.id))throw new Error(`Duplicate scenario ${s.id}`);scenarios.set(s.id,s);}
export const demoChoices=[...scenarios.values()].map(({id,title,description})=>({id,title,description}));
// A scenario is an offline initial state, never an executable sequence. All writes go through normal IPC.
export async function createDemo(kind:DemoKind,onCreated:(id:string)=>void):Promise<string>{
 const s=scenarios.get(kind);if(!s)throw new Error(`Unknown scenario ${kind}`);
 const ws=await api.create(`DEMO · ${s.title} · ${new Date().toISOString().slice(0,19)}`);const w=ws.id;onCreated(w);
 const allEntities=new Map<string,string>();
 for(const h of s.hosts){
   const host=await api.addHost(w,h.address,h.label,h.os);
   for(const a of h.services)await api.addService(w,{...a,host_id:host.id,source:"manual"});
   for(const o of h.observations)await api.observe(w,host.id,o);
   const ids=new Map<string,string>();for(const e of h.entities){const {key:entityKey,...data}=e;const id=await graphApi.entity(w,{...data,host_id:host.id});ids.set(entityKey,id);allEntities.set(`${h.key}:${entityKey}`,id);}
   if(h.session){const identity=h.entities.find(e=>e.key===h.session!.identity)!;const session=await invoke<string>("record_session",{workspaceId:w,input:{host_id:host.id,identity_id:ids.get(identity.key)!,label:h.session.label,platform:h.os,principal:identity.label,provenance:"SIMULATED fixture; no session connection occurred"}});if(h.session.permission)await invoke("record_permission",{workspaceId:w,input:{session_id:session,...h.session.permission,provenance:"SIMULATED permission observation"}});}
   if(h.review){const step=(await buildPipeline(await api.snapshot(w),await graphApi.snapshot(w))).find(x=>x.hostId===host.id&&x.key===`service:${h.review}`);if(!step||step.state!=="ready")throw new Error("Synthetic service review not ready");await graphApi.investigation(w,{host_id:host.id,title:step.title,notes:planNotes(step)});const task=(await graphApi.snapshot(w)).investigations.find(i=>i.host_id===host.id&&i.notes.startsWith(step.marker+"\n"));if(!task)throw new Error("Synthetic investigation not saved");await graphApi.update(w,task.id,"completed","SIMULATED: service role reviewed; no real access or vulnerability validated.");await invoke("evidence_attach",{workspaceId:w,input:{host_id:host.id,investigation_id:task.id,name:"SIMULATED-service-review.txt",note:"Synthetic training evidence only",content:Array.from(new TextEncoder().encode("ARX DEMO ONLY\nNo network connection occurred.\n"))}});}
 }
 for(const r of s.relations??[]){const source_id=allEntities.get(`${r.source_host}:${r.source_entity}`),target_id=allEntities.get(`${r.target_host}:${r.target_entity}`);if(!source_id||!target_id)throw new Error("Synthetic relation references an unknown entity");await graphApi.relation(w,{source_id,target_id,kind:r.kind,provenance:r.provenance});}
 return w;
}
