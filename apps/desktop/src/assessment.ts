import {invoke} from "@tauri-apps/api/core";
import type {Snapshot} from "./workbench";
import type {GraphSnapshot} from "./graph-api";
export type SessionInput={host_id:string;identity_id:string|null;label:string;platform:string;principal:string;provenance:string};
export type Session={id:string;data:SessionInput;opened_at:string;closed_at:string|null};
export type PermissionInput={session_id:string;resource:string;permission:string;outcome:string;provenance:string};
export type Permission={id:number;data:PermissionInput;created_at:string};
export type Check={id:string;host_id:string;subject:string;title:string;status:string;present:string[];missing:string[];reference:string};
export type AccessSnapshot={schema_version:1;sessions:Session[];permissions:Permission[];checks:Check[]};
export type AssessmentSnapshot={schema_version:1;inventory:Snapshot;graph:GraphSnapshot;access:AccessSnapshot};
export async function loadAssessment(workspaceId:string):Promise<AssessmentSnapshot>{
 const a=await invoke<AssessmentSnapshot>("assessment_snapshot",{workspaceId});
 const s=a?.inventory,g=a?.graph,c=a?.access;
 if(a?.schema_version!==1||s?.schema_version!==1||s.workspace?.id!==workspaceId||g?.schema_version!==1||c?.schema_version!==1||![s.hosts,s.services,s.observations,s.findings,s.events,s.review_items,g.entities,g.relations,g.investigations,g.positions,c.sessions,c.permissions,c.checks].every(Array.isArray))throw new Error("Unsupported assessment snapshot contract");
 return a;
}
