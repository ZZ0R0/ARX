import type {Host, Service, Snapshot} from "./workbench";
import type {GraphEntity, GraphSnapshot} from "./graph-api";
import {ruleRevision,rules} from "./advice-catalog";
import {canonicalProtocol} from "./protocol-normalization";
import type {CommandKind,Course,Rule} from "./advice-catalog";
export type Binding={name:string;value:string;source:string};
export type Template={title:string;syntax:string;command:string|null;missing:string[];note:string};
export type Advice={id:string;ruleId:string;revision:string;hostId:string;endpoint:string;title:string;reason:string;priority:number;priorityReason:string;facts:string[];bindings:Binding[];expected:string[];course:Course;mitre:string[];template:Template|null;basis:unknown};
const normalized=canonicalProtocol;
const endpoint=(s:Service)=>`${s.transport}:${s.port}`;
const sorted=<T extends {id:string}>(xs:T[])=>[...xs].sort((a,b)=>a.id.localeCompare(b.id));
const quote=(s:string)=>"'"+s.replace(/'/g,"'\"'\"'")+"'";
const literalIp=(s:string)=>/^[0-9.]+$/.test(s)&&s.split(".").length===4&&s.split(".").every(n=>/^\d{1,3}$/.test(n)&&Number(n)<=255)||/^[0-9a-fA-F:]+$/.test(s)&&s.includes(":");
const dnsName=(s:string)=>s.length<=253&&s.split(".").every(p=>/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/.test(p));
function observedEntities(g:GraphSnapshot,host:string){return sorted(g.entities.filter(e=>e.data.host_id===host&&!e.archived&&["observed","confirmed"].includes(e.data.confidence)));}
function entityBinding(e:GraphEntity,name:string):Binding{return {name,value:e.data.label,source:`Entity ${e.id} · ${e.data.provenance}`};}
function template(kind:CommandKind|undefined,h:Host,s:Service,domains:GraphEntity[]):Template|null {
 if(!kind)return null;
 const ip=h.address,port=String(s.port),authority=ip.includes(":")?`[${ip}]:${port}`:`${ip}:${port}`;
 const invalid=!literalIp(ip)||!Number.isInteger(s.port)||s.port<1||s.port>65535;
 if(kind==="http-head"){
   const scheme=normalized(s.name).startsWith("https")?"https":"http";
   const syntax="curl --disable --noproxy '*' --head --max-time 10 -- '<scheme>://<address>:<port>/'";
   const missing=invalid||s.transport!=="tcp"?["Valid TCP endpoint"]:[];
   return {title:"Single HTTP response",syntax,command:missing.length?null:`curl --disable --noproxy '*' --head --max-time 10 -- ${quote(`${scheme}://${authority}/`)}`,missing,note:"One request; no redirects, credentials or certificate-validation bypass. Explicitly confirm scope before copying."};
 }
 if(kind==="smtp-starttls"||kind==="smtp-tls"||kind==="ldap-tls"){
   const implicit=kind!=="smtp-starttls"||normalized(s.name)==="smtps";
   const mode=implicit?"":" -starttls smtp";
   const syntax=`timeout 10s openssl s_client -connect '<address>:<port>'${mode} -brief </dev/null`;
   const missing=invalid||s.transport!=="tcp"?["Valid TCP endpoint"]:[];
   return {title:"Transport handshake",syntax,command:missing.length?null:`timeout 10s openssl s_client -connect ${quote(authority)}${mode} -brief </dev/null`,missing,note:"No login or message submission. The handshake records negotiation evidence; it does not establish trust or authorization."};
 }
 if(kind==="dns-soa"){
   const names=Array.from(new Set(domains.map(e=>e.data.label.replace(/\.$/,"").toLowerCase()).filter(dnsName)));
   const missing:string[]=[];if(invalid||!["tcp","udp"].includes(s.transport))missing.push("Valid DNS endpoint");if(domains.some(e=>!dnsName(e.data.label.replace(/\.$/,""))))missing.push("Resolve invalid domain observation");if(names.length!==1)missing.push(names.length?"Resolve conflicting observed domain names":"Observed domain on this machine");
   const syntax="dig -r @<address> -p <port> +norecurse +time=2 +tries=1 <domain> SOA";
   return {title:"Single non-recursive SOA query",syntax,command:missing.length?null:`dig -r ${quote("@"+ip)} -p ${port}${s.transport==="tcp"?" +tcp":""} +norecurse +time=2 +tries=1 ${quote(names[0]+".")} SOA`,missing,note:"Only the registered DNS endpoint is queried; no brute-force enumeration, recursion or new target discovery."};
 }
 return null;
}
function applicable(r:Rule,s:Service,identities:GraphEntity[],entities:GraphEntity[]){return s.state==="open"&&(!r.protocols.length||r.protocols.some(p=>normalized(p)===normalized(s.name)))&&(r.condition==="open"||r.condition==="missing-fingerprint"&&(!s.name.trim()||!s.product.trim()||!s.version.trim())||r.condition==="identity-observed"&&identities.length>0||r.condition==="entity-observed"&&entities.some(e=>r.entityKinds?.includes(e.data.kind)));}
// Pure projection of the current immutable snapshots. No network, command execution or secret access.
export function deriveAdvice(snapshot:Snapshot,g:GraphSnapshot,hostId:string):Advice[]{
 const h=snapshot.hosts.find(x=>x.id===hostId);if(!h)return [];
 const entities=observedEntities(g,h.id),identities=entities.filter(e=>e.data.kind==="identity"),domains=entities.filter(e=>e.data.kind==="domain");
 const services=snapshot.services.filter(s=>s.host_id===h.id).sort((a,b)=>endpoint(a).localeCompare(endpoint(b)));
 const result:Advice[]=[];
 for(const s of services) for(const r of rules){
   if(!applicable(r,s,identities,entities))continue;
   const includeIdentity=r.condition==="identity-observed",includeDomain=r.id==="dns-role"||r.id==="smtp-tls"||includeIdentity;
   const scoped=sorted(Array.from(new Map([... (includeIdentity?identities:[]),...(includeDomain?domains:[]),...entities.filter(e=>r.condition==="entity-observed"&&r.entityKinds?.includes(e.data.kind))].map(e=>[e.id,e])).values()));
   // Explicit relations are context only. A matching string or a relation never establishes credentials or scope.
   const localIds=new Set(entities.map(e=>e.id));const scopedIds=new Set(scoped.map(e=>e.id));
   const relations=g.relations.filter(x=>localIds.has(x.data.source_id)&&localIds.has(x.data.target_id)&&(scopedIds.has(x.data.source_id)||scopedIds.has(x.data.target_id))).sort((a,b)=>a.id-b.id);
   const bindings:Binding[]=[{name:"address",value:h.address,source:`Host ${h.id}`},{name:"port",value:String(s.port),source:`Service ${endpoint(s)} · ${s.source}`},{name:"protocol",value:s.name||"unknown",source:`Service ${endpoint(s)} · ${s.source}`},{name:"product",value:s.product||"unknown",source:s.source},{name:"version",value:s.version||"unknown",source:s.source},...scoped.map(e=>entityBinding(e,e.data.kind))];
   const facts=[`${s.name||"unknown"} ${s.port}/${s.transport} · ${s.state} · ${s.source}`,`${s.product||"unknown product"} / ${s.version||"unknown version"}`,...scoped.map(e=>`${e.data.kind}: ${e.data.label} (${e.data.confidence}) — ${e.data.provenance}`),...relations.map(x=>`Recorded relation #${x.id}: ${x.data.kind} · ${x.data.provenance}`)];
   const cmd=template(r.command,h,s,domains);
   const penalty=cmd?.missing.length?15:0;
   const revision=ruleRevision(r.id);
   result.push({id:`advice:${r.id}:${endpoint(s)}`,ruleId:r.id,revision,hostId:h.id,endpoint:endpoint(s),title:r.title,reason:r.reason,priority:r.priority-penalty,priorityReason:`Base information priority ${r.priority}${penalty?" − 15 (command parameters unresolved)":""}; not a vulnerability score`,facts,bindings,expected:r.expected,course:r.course,mitre:r.mitre,template:cmd,basis:[revision,r.id,h.address,s.name,s.transport,s.port,s.state,s.product,s.version,s.source,scoped.map(e=>[e.id,e.revision,e.data.confidence,e.data.label,e.data.provenance]),relations.map(x=>[x.id,x.data]) ]});
 }
 return result.sort((a,b)=>b.priority-a.priority||a.id.localeCompare(b.id));
}
