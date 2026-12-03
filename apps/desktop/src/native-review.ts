import {invoke} from "@tauri-apps/api/core";
import type {Snapshot} from "./workbench";
import type {GraphSnapshot} from "./graph-api";
import type {VersionedRule} from "./advice-catalog";
export type RegisteredRule={rule:VersionedRule;course_markdown:string;cheatsheet_markdown:string|null;origin:string;digest:string};
export type ReviewMatch={host_id:string;endpoint:string;rule_id:string};
export type RelationReview={id:number;source_host:string;target_host:string;facts:string[];basis:unknown};
export type NativeReview={schema_version:1;directory:string;warnings:string[];rules:RegisteredRule[];matches:ReviewMatch[];relations:RelationReview[]};
export async function nativeReview(snapshot:Snapshot,graph:GraphSnapshot):Promise<NativeReview>{
 const result=await invoke<NativeReview>("review_context",{snapshot,graph});
 if(result.schema_version!==1||typeof result.directory!=="string"||!Array.isArray(result.warnings)||!Array.isArray(result.rules)||!Array.isArray(result.matches)||!Array.isArray(result.relations))throw new Error("Unsupported native review contract");
 const ids=new Set<string>();for(const entry of result.rules){if(!entry.rule||!entry.rule.id||ids.has(entry.rule.id)||!entry.digest||typeof entry.course_markdown!=="string")throw new Error("Invalid native rule registry");ids.add(entry.rule.id);}
 if(result.matches.some(m=>!ids.has(m.rule_id)))throw new Error("Native match references an unknown rule");
 return result;
}
