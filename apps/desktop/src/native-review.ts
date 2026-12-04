import {invoke} from "@tauri-apps/api/core";
import type {Snapshot} from "./workbench";
import type {GraphSnapshot} from "./graph-api";
import type {Template} from "./context-intelligence";
import type {VersionedRule} from "./advice-catalog";
export type RegisteredRule={rule:VersionedRule;course_markdown:string;cheatsheet_markdown:string|null;origin:string;digest:string};
export type DiagnosticDescriptor={id:string;tool:string;protocols:string[];transports:string[];adapter:string|null;local_pack:boolean;description:string};
export type ReviewCatalog={schema_version:1;directory:string;warnings:string[];rules:RegisteredRule[];diagnostics:DiagnosticDescriptor[]};
export async function loadReviewCatalog():Promise<ReviewCatalog>{
 const result=await invoke<ReviewCatalog>("review_catalog");
 if(result.schema_version!==1||!Array.isArray(result.rules)||!Array.isArray(result.warnings)||typeof result.directory!=="string"||!Array.isArray(result.diagnostics))throw new Error("Unsupported course catalog");
 const ids=new Set<string>();for(const entry of result.rules){if(!entry.rule?.id||ids.has(entry.rule.id)||typeof entry.course_markdown!=="string"||!entry.digest)throw new Error("Invalid course catalog entry");ids.add(entry.rule.id);}
 const diagnosticIds=new Set<string>();for(const d of result.diagnostics){if(typeof d.id!=="string"||diagnosticIds.has(d.id)||typeof d.tool!=="string"||!Array.isArray(d.protocols)||!Array.isArray(d.transports)||typeof d.local_pack!=="boolean"||!(d.adapter===null||typeof d.adapter==="string")||typeof d.description!=="string")throw new Error("Invalid diagnostic registry entry");diagnosticIds.add(d.id);}
 return result;
}
export type ReviewMatch={host_id:string;endpoint:string;rule_id:string;entity_ids:string[];relation_ids:number[];reasons:string[];template:Template|null;priority:number;priority_reason:string;data_gap:boolean};
export type RelationReview={id:number;source_host:string;target_host:string;facts:string[];basis:unknown};
export type NativeReview={schema_version:1;directory:string;warnings:string[];rules:RegisteredRule[];matches:ReviewMatch[];relations:RelationReview[]};
export async function nativeReview(snapshot:Snapshot,graph:GraphSnapshot):Promise<NativeReview>{
 const result=await invoke<NativeReview>("review_context",{snapshot,graph});
 if(result.schema_version!==1||typeof result.directory!=="string"||!Array.isArray(result.warnings)||!Array.isArray(result.rules)||!Array.isArray(result.matches)||!Array.isArray(result.relations))throw new Error("Unsupported native review contract");
 const ids=new Set<string>();for(const entry of result.rules){if(!entry.rule||!entry.rule.id||ids.has(entry.rule.id)||!entry.digest||typeof entry.course_markdown!=="string")throw new Error("Invalid native rule registry");ids.add(entry.rule.id);}
 if(result.matches.some(m=>!ids.has(m.rule_id)||!Array.isArray(m.entity_ids)||!Array.isArray(m.relation_ids)||!Array.isArray(m.reasons)||!Number.isInteger(m.priority)||m.priority<0||m.priority>100||typeof m.priority_reason!=="string"||typeof m.data_gap!=="boolean"||!(m.template===null||typeof m.template?.title==="string"&&typeof m.template.syntax==="string"&&typeof m.template.note==="string"&&Array.isArray(m.template.missing)&&(m.template.command===null||typeof m.template.command==="string"))))throw new Error("Native match references an unknown rule");
 return result;
}
