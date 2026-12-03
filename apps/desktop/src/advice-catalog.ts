// Build-time data packs. Runtime import and native evaluator are subsequent milestones.
export const CATALOG_REVISION = "2026-12-03.3";
export type CommandKind = "http-head" | "smtp-starttls" | "smtp-tls" | "dns-soa" | "ldap-tls" | "local-reference";
export type Course = { title:string; concept:string; method:string[]; interpretation:string[]; limits:string; source:string; htb:string };
export type Rule = {
 id:string; protocols:readonly string[]; condition:"open"|"missing-fingerprint"|"identity-observed"|"entity-observed"; entityKinds?:readonly string[]; priority:number;
 title:string; reason:string; expected:string[]; command?:CommandKind; course:Course; mitre:string[];
};
export type VersionedRule=Rule & {revision:string};
const files=import.meta.glob("../../../knowledge/review/rules/*.json",{eager:true,import:"default"}) as Record<string,unknown>;
const documents=import.meta.glob("../../../knowledge/review/courses/*.md",{eager:true,query:"?raw",import:"default"}) as Record<string,string>;
const cheatsheets=import.meta.glob("../../../knowledge/review/cheatsheets/*.md",{eager:true,query:"?raw",import:"default"}) as Record<string,string>;
const text=(v:unknown):v is string=>typeof v==="string"&&v.trim().length>0;
const strings=(v:unknown):v is string[]=>Array.isArray(v)&&v.every(text);
const kinds=["identity","group","domain","application","share","file","configuration","session","privilege","network","other"];
const conditions=["open","missing-fingerprint","identity-observed","entity-observed"];
const commands=["http-head","smtp-starttls","smtp-tls","dns-soa","ldap-tls","local-reference"];
function checked(value:unknown,path:string):VersionedRule {
 const r=value as VersionedRule|undefined;
 if(!r||!text(r.id)||! /^[a-z0-9-]+$/.test(r.id)||!path.endsWith(`/${r.id}.json`)||!text(r.revision)||!text(r.title)||!text(r.reason)||!strings(r.protocols)||!conditions.includes(r.condition)||!Number.isInteger(r.priority)||r.priority<0||r.priority>100||!strings(r.expected)||!r.expected.length||!strings(r.mitre)||!r.mitre.every(x=>/^T\d{4}(\.\d{3})?$/.test(x))||r.command!==undefined&&!commands.includes(r.command)||r.entityKinds!==undefined&&(!strings(r.entityKinds)||!r.entityKinds.every(x=>kinds.includes(x)))||r.condition==="entity-observed"&&!r.entityKinds?.length) throw new Error(`Invalid rule: ${path}`);
 const c=r.course;
 if(!c||![c.title,c.concept,c.limits,c.source,c.htb].every(text)||!strings(c.method)||!c.method.length||!strings(c.interpretation)||!c.interpretation.length)throw new Error(`Invalid course metadata: ${path}`);
 if(!text(documents[`../../../knowledge/review/courses/${r.id}.md`]))throw new Error(`Missing course document: ${r.id}`);
 return r;
}
const registry=new Map<string,VersionedRule>();
for(const [path,value] of Object.entries(files).sort(([a],[b])=>a.localeCompare(b))){const r=checked(value,path);if(registry.has(r.id))throw new Error(`Duplicate rule ${r.id}`);registry.set(r.id,r);}
if(!registry.size)throw new Error("Review catalog is empty");
export const rules:readonly Rule[]=[...registry.values()];
export function ruleRevision(ruleId:string):string {const r=registry.get(ruleId);if(!r)throw new Error(`Unknown rule ${ruleId}`);return r.revision;}
export function courseMarkdown(ruleId:string):string|null{return documents[`../../../knowledge/review/courses/${ruleId}.md`]??null;}

export function cheatsheetMarkdown(ruleId:string):string|null{return cheatsheets[`../../../knowledge/review/cheatsheets/${ruleId}.md`]??null;}
