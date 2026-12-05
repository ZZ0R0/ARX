import type {Service, Snapshot} from "./workbench";
import type {GraphEntity, GraphSnapshot} from "./graph-api";
import type {NativeReview,ReviewMatch} from "./native-review";
import type {CalculatorRecord} from "./evidence-calculations";
import type {Course} from "./advice-catalog";
export type Binding={name:string;value:string;source:string};
export type Template={title:string;syntax:string;command:string|null;missing:string[];note:string};
export type Advice={id:string;ruleId:string;revision:string;hostId:string;endpoint:string;title:string;reason:string;priority:number;priorityReason:string;dataGap:boolean;facts:string[];bindings:Binding[];expected:string[];course:Course;mitre:string[];template:Template|null;basis:unknown;courseDocument:string;cheatsheetDocument:string|null;origin:string;metadataKind?:RuleMetadata|undefined;metadataRecords?:CalculatorRecord[]};
type RuleMetadata="http"|"certificate"|"dns-soa"|"ssh-fingerprint";
const endpoint=(s:Service)=>`${s.transport}:${s.port}`;
const sorted=<T extends {id:string}>(xs:T[])=>[...xs].sort((a,b)=>a.id.localeCompare(b.id));
function observedEntities(g:GraphSnapshot,host:string){return sorted(g.entities.filter(e=>e.data.host_id===host&&!e.archived&&["observed","confirmed"].includes(e.data.confidence)));}
function entityBinding(e:GraphEntity,name:string):Binding{return {name,value:e.data.label,source:`Entity ${e.id} · ${e.data.endpoint??"host-wide (no endpoint link)"} · ${e.data.provenance}`};}
// Pure projection of the current immutable snapshots. No network, command execution or secret access.
export function deriveAdvice(snapshot:Snapshot,g:GraphSnapshot,hostId:string,review?:NativeReview):Advice[]{
 const h=snapshot.hosts.find(x=>x.id===hostId);if(!h||!review)return [];
 const entities=observedEntities(g,h.id);
 const services=snapshot.services.filter(s=>s.host_id===h.id).sort((a,b)=>endpoint(a).localeCompare(endpoint(b)));
 const result:Advice[]=[];
 const matches=new Map<string,Map<string,ReviewMatch>>();
 for(const m of review.matches)if(m.host_id===h.id){const set=matches.get(m.endpoint)??new Map<string,ReviewMatch>();set.set(m.rule_id,m);matches.set(m.endpoint,set);}
 const rules=new Map(review.rules.map(e=>[e.rule.id,e]));
 for(const s of services) for(const match of matches.get(endpoint(s))?.values()??[]){
   const entry=rules.get(match.rule_id);if(!entry)continue;const r=entry.rule;
   const evidenceIds=new Set(match.entity_ids),relationIds=new Set(match.relation_ids);
   const scoped=entities.filter(e=>evidenceIds.has(e.id));
   const relations=g.relations.filter(x=>relationIds.has(x.id)&&evidenceIds.has(x.data.source_id)&&evidenceIds.has(x.data.target_id)).sort((a,b)=>a.id-b.id);
   // The native projection supplies the evidence. Never substitute other hosts' facts.
   if(scoped.length!==evidenceIds.size||relations.length!==relationIds.size)continue;
   const bindings:Binding[]=[{name:"address",value:h.address,source:`Host ${h.id}`},{name:"port",value:String(s.port),source:`Service ${endpoint(s)} · ${s.source}`},{name:"protocol",value:s.name||"unknown",source:`Service ${endpoint(s)} · ${s.source}`},{name:"product",value:s.product||"unknown",source:s.source},{name:"version",value:s.version||"unknown",source:s.source},...scoped.map(e=>entityBinding(e,e.data.kind))];
   const facts=[...match.reasons,`${s.name||"unknown"} ${s.port}/${s.transport} · ${s.state} · ${s.source}`,`${s.product||"unknown product"} / ${s.version||"unknown version"}`,...scoped.map(e=>`${e.data.kind}: ${e.data.label} (${e.data.confidence}; ${e.data.endpoint??"host-wide, endpoint unspecified"}) — ${e.data.provenance}${(r.metadataEvidence||r.metadataIncomplete)?` · ${e.data.notes}`:""}`),...relations.map(x=>`Recorded relation #${x.id}: ${x.data.kind} · ${x.data.provenance}`)];
   const cmd=match.template;
   const revision=r.revision;
   const metadataKind=r.metadataIncomplete??r.metadataEvidence??r.metadataMissing;
   const metadataRecords=metadataKind?scoped.filter(e=>e.data.endpoint===endpoint(s)&&e.data.metadata_kind===metadataKind).map(e=>({id:e.id,revision:e.revision,kind:metadataKind,notes:e.data.notes,source:e.data.provenance})):[];
   result.push({id:`advice:${r.id}:${endpoint(s)}`,ruleId:r.id,revision,hostId:h.id,endpoint:endpoint(s),title:r.title,reason:r.reason,priority:match.priority,priorityReason:match.priority_reason,dataGap:match.data_gap,facts,bindings,expected:r.expected,course:r.course,mitre:r.mitre,template:cmd,courseDocument:entry.course_markdown,cheatsheetDocument:entry.cheatsheet_markdown,origin:entry.origin,metadataKind,metadataRecords,basis:[revision,entry.digest,r.id,h.address,s.name,s.transport,s.port,s.state,s.product,s.version,s.source,match.reasons,cmd,scoped.map(e=>[e.id,e.revision,e.data.confidence,e.data.label,e.data.provenance,e.data.endpoint??null]),relations.map(x=>[x.id,x.data]) ]});
 }
 return result.sort((a,b)=>b.priority-a.priority||a.id.localeCompare(b.id));
}
