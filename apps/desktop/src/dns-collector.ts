import type {Snapshot} from './workbench';
import type {GraphSnapshot} from './graph-api';
import {canonicalProtocol} from './protocol-normalization';
export type DnsCollector={workspaceId:string;hostId:string;port:number;transport:'tcp'|'udp';expectedAddress:string;expectedDomain:string;expectedEvent:number};
function validDomain(s:string):boolean{return s.length>0&&s.length<=253&&s.split('.').every(l=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(l));}
export function dnsCollector(snapshot:Snapshot,graph:GraphSnapshot|null,hostId:string,endpoint?:string):DnsCollector|undefined{
 if(!graph||!endpoint||snapshot.workspace.name.startsWith('DEMO · '))return undefined;
 const h=snapshot.hosts.find(h=>h.id===hostId),s=snapshot.services.find(s=>s.host_id===hostId&&`${s.transport}:${s.port}`===endpoint);
 if(!h||!s||s.state!=='open'||canonicalProtocol(s.name)!=='dns'||(s.transport!=='tcp'&&s.transport!=='udp'))return undefined;
 const names=[...new Set(graph.entities.filter(e=>!e.archived&&e.data.host_id===hostId&&e.data.kind==='domain'&&['observed','confirmed'].includes(e.data.confidence)&&(!e.data.endpoint||e.data.endpoint===endpoint)).map(e=>e.data.label.replace(/\.$/,'').toLowerCase()))];
 if(names.length!==1||!validDomain(names[0]))return undefined;
 return {workspaceId:snapshot.workspace.id,hostId,port:s.port,transport:s.transport,expectedAddress:h.address,expectedDomain:names[0],expectedEvent:snapshot.events[0]?.id??0};
}
