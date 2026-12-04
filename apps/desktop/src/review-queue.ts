import type {Step} from "./pipeline-engine";
import type {Host} from "./workbench";

export type QueueView="next"|"blocked"|"history";
export type QueueKind="all"|"context"|"missing"|"documentation";
export type QueueScope={hostId?:string|null;endpoint?:string|null};
const openStates=new Set(["ready","stale","planned","in_progress","inconclusive"]);
const historyStates=new Set(["completed","skipped"]);
export function reviewQueue(steps:Step[],hosts:Host[],scope:QueueScope,view:QueueView,kind:QueueKind,query:string){
 const names=new Map(hosts.map(h=>[h.id,`${h.label} ${h.address}`]));
 const scoped=steps.filter(s=>!s.automatic&&(!scope.hostId||s.hostId===scope.hostId)&&(!scope.endpoint||s.advice?.endpoint===scope.endpoint||s.key===`service:${scope.endpoint}`));
 const counts={next:0,blocked:0,history:0};
 for(const s of scoped){if(openStates.has(s.state))counts.next++;else if(s.state==="blocked")counts.blocked++;else if(historyStates.has(s.state))counts.history++;}
 const needle=query.trim().toLowerCase();
 const rows=scoped.filter(s=>view==="next"?openStates.has(s.state):view==="blocked"?s.state==="blocked":historyStates.has(s.state))
  .filter(s=>kind==="all"||kind==="context"&&!!s.advice||kind==="missing"&&!!s.advice?.dataGap||kind==="documentation"&&!!s.advice&&!s.advice.template)
  .filter(s=>!needle||[s.title,s.description,s.advice?.ruleId??"",s.hostId?names.get(s.hostId)??"":"assessment",s.advice?.endpoint??""].some(t=>t.toLowerCase().includes(needle)));
 // Resume interrupted reviews before opening more. Rule priorities are information-review priorities only.
 const bucket=(s:Step)=>s.state==="in_progress"?0:s.state==="stale"?1:s.state==="inconclusive"?2:s.state==="planned"?3:4;
 const priority=(s:Step)=>s.advice?.priority??(s.key==="inventory"?100:40);
 rows.sort((a,b)=>view==="next"?bucket(a)-bucket(b)||priority(b)-priority(a)||a.id.localeCompare(b.id):view==="history"?(b.task?.id??0)-(a.task?.id??0)||a.id.localeCompare(b.id):a.waiting.length-b.waiting.length||a.id.localeCompare(b.id));
 return {rows,counts};
}
