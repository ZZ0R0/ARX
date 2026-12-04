import type {Snapshot} from './workbench';
import {canonicalProtocol} from './protocol-normalization';
export type HttpCollector={workspaceId:string;hostId:string;port:number;expectedAddress:string;expectedScheme:'http'|'https';expectedEvent:number};
/** Provide a UI affordance only for one already-recorded HTTP service; backend revalidates. */
export function httpCollector(snapshot:Snapshot,hostId:string,endpoint?:string):HttpCollector|undefined{
 if(snapshot.workspace.name.startsWith('DEMO · ')||!endpoint)return undefined;
 const h=snapshot.hosts.find(h=>h.id===hostId),s=snapshot.services.find(s=>s.host_id===hostId&&`${s.transport}:${s.port}`===endpoint);
 if(!h||!s||s.state!=='open'||s.transport!=='tcp')return undefined;
 const protocol=canonicalProtocol(s.name);
 if(protocol!=='http'&&protocol!=='https')return undefined;
 return {workspaceId:snapshot.workspace.id,hostId,port:s.port,expectedAddress:h.address,expectedScheme:protocol,expectedEvent:snapshot.events[0]?.id??0};
}
