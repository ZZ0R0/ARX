import { invoke } from "@tauri-apps/api/core";
export const entityKinds=["identity","group","domain","application","share","file","configuration","session","privilege","network","other"] as const;
export const relationKinds=["associated_with","member_of","belongs_to","observed_in","depends_on","references"] as const;
export const statuses=["planned","in_progress","completed","inconclusive","skipped"] as const;
export interface EntityInput { host_id:string|null; kind:string; label:string; notes:string; provenance:string; confidence:string }
export interface GraphEntity { id:string; data:EntityInput; created_at:string }
export interface RelationInput { source_id:string; target_id:string; kind:string; provenance:string }
export interface GraphRelation { id:number; data:RelationInput; created_at:string }
export interface ReferenceOrigin { pack_id:string; entry_id:string; revision:string; pack_sha256:string; entry_title:string; reference:string }
export interface Investigation { id:number; host_id:string|null; title:string; notes:string; status:string; result:string; created_at:string; reference?:ReferenceOrigin|null }
export interface GraphSnapshot { schema_version:1; entities:GraphEntity[]; relations:GraphRelation[]; investigations:Investigation[] }
export const graphApi={
 snapshot:async(workspaceId:string)=>{const s=await invoke<GraphSnapshot>("graph_snapshot",{workspaceId});if(s.schema_version!==1||!Array.isArray(s.entities)||!Array.isArray(s.relations)||!Array.isArray(s.investigations))throw new Error("Unsupported graph contract");return s;},
 entity:(workspaceId:string,input:EntityInput)=>invoke<string>("add_graph_entity",{workspaceId,input}),
 relation:(workspaceId:string,input:RelationInput)=>invoke<void>("add_graph_relation",{workspaceId,input}),
 investigation:(workspaceId:string,input:{host_id:string|null;title:string;notes:string})=>invoke<void>("add_investigation",{workspaceId,input}),
 update:(workspaceId:string,id:number,status:string,result:string)=>invoke<void>("update_investigation",{workspaceId,id,status,result}),
};
