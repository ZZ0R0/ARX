import { invoke } from "@tauri-apps/api/core";
export interface Workspace { id:string; name:string; created_at:string }
export interface Host { id:string; address:string; label:string; os:string }
export interface Service { host_id:string; transport:string; port:number; name:string; product:string; version:string; state:string; source:string }
export interface Observation { id:number; host_id:string; text:string; created_at:string }
export interface Finding { id:number; host_id:string; title:string; severity:string; evidence:string; remediation:string; created_at:string }
export interface Event { id:number; kind:string; detail:string; created_at:string }
export interface ReviewItem { id:string; host_id:string; title:string; reason:string; reference:string }
export interface Snapshot { schema_version:1; workspace:Workspace; hosts:Host[]; services:Service[]; observations:Observation[]; findings:Finding[]; events:Event[]; review_items:ReviewItem[] }
export interface ImportSummary { matched_hosts:number; imported_services:number; skipped_hosts:number; artifact_id:number }
export const api = {
  list: () => invoke<Workspace[]>("list_workspaces"),
  create: (name:string) => invoke<Workspace>("create_workspace",{name}),
  snapshot: async (workspaceId:string) => {
    const s = await invoke<Snapshot>("workspace_snapshot",{workspaceId});
    if(s.schema_version!==1 || !Array.isArray(s.hosts) || !Array.isArray(s.services) || !Array.isArray(s.observations) || !Array.isArray(s.findings) || !Array.isArray(s.events) || !Array.isArray(s.review_items)) throw new Error("Unsupported workspace contract");
    return s;
  },
  addHost:(workspaceId:string,address:string,label:string,os:string)=>invoke<Host>("add_host",{workspaceId,address,label,os}),
  updateHost:(workspaceId:string,hostId:string,label:string,os:string)=>invoke<void>("update_host",{workspaceId,hostId,label,os}),
  addService:(workspaceId:string,service:Service)=>invoke<void>("add_service",{workspaceId,service}),
  observe:(workspaceId:string,hostId:string,text:string)=>invoke<void>("add_observation",{workspaceId,hostId,text}),
  finding:(workspaceId:string,hostId:string,title:string,severity:string,evidence:string,remediation:string)=>invoke<void>("add_finding",{workspaceId,hostId,title,severity,evidence,remediation}),
  import:(workspaceId:string,xml:string)=>invoke<ImportSummary>("import_nmap",{workspaceId,xml}),
  report:(workspaceId:string)=>invoke<string>("report_markdown",{workspaceId}),
};
