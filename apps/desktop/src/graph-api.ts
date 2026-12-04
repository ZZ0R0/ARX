import { invoke } from "@tauri-apps/api/core";
export const entityKinds=["identity","group","domain","application","share","file","configuration","session","privilege","network","other"] as const;
export const relationKinds=["associated_with","member_of","belongs_to","observed_in","depends_on","references"] as const;
export const statuses=["planned","in_progress","completed","inconclusive","skipped"] as const;
export interface EntityInput { host_id:string|null; endpoint?:string; metadata_kind?:string; kind:string; label:string; notes:string; provenance:string; confidence:string }
export interface GraphEntity { id:string; data:EntityInput; created_at:string; revision:number; archived:boolean }
export interface GraphPosition { node_id:string; x:number; y:number }
export interface EntityEdit { expected_revision:number; label:string; notes:string; provenance:string; confidence:string; archived:boolean }
export interface EntityRevision extends Omit<EntityEdit,"expected_revision"> { revision:number; recorded_at:string }
export interface RelationInput { source_id:string; target_id:string; kind:string; provenance:string }
export interface GraphRelation { id:number; data:RelationInput; created_at:string }
export interface ReferenceOrigin { pack_id:string; entry_id:string; revision:string; pack_sha256:string; entry_title:string; reference:string }
export interface Investigation { id:number; host_id:string|null; title:string; notes:string; status:string; result:string; created_at:string; reference?:ReferenceOrigin|null }
export interface GraphSnapshot { schema_version:1; entities:GraphEntity[]; relations:GraphRelation[]; investigations:Investigation[]; positions:GraphPosition[] }
export const graphApi={
 position:(workspaceId:string,position:GraphPosition)=>invoke<void>("graph_position",{workspaceId,position}),
 resetLayout:(workspaceId:string)=>invoke<void>("graph_reset_layout",{workspaceId}),
 edit:(workspaceId:string,id:string,input:EntityEdit)=>invoke<void>("graph_edit_entity",{workspaceId,id,input}),
 history:(workspaceId:string,id:string)=>invoke<EntityRevision[]>("graph_entity_history",{workspaceId,id}),
 snapshot:async(workspaceId:string)=>{const s=await invoke<GraphSnapshot>("graph_snapshot",{workspaceId});if(s.schema_version!==1||!Array.isArray(s.entities)||!Array.isArray(s.relations)||!Array.isArray(s.investigations)||!Array.isArray(s.positions))throw new Error("Unsupported graph contract");return s;},
 entity:(workspaceId:string,input:EntityInput)=>invoke<string>("add_graph_entity",{workspaceId,input}),
 relation:(workspaceId:string,input:RelationInput)=>invoke<void>("add_graph_relation",{workspaceId,input}),
 investigation:(workspaceId:string,input:{host_id:string|null;title:string;notes:string})=>invoke<void>("add_investigation",{workspaceId,input}),
 update:(workspaceId:string,id:number,status:string,result:string)=>invoke<void>("update_investigation",{workspaceId,id,status,result}),
};
