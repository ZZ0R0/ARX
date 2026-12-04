import type {Step} from "./pipeline-engine";
import type {Host} from "./workbench";

export type QueueView="next"|"blocked"|"history";
export type QueueKind="all"|"context"|"missing"|"documentation";
export type QueueScope={hostId?:string|null;endpoint?:string|null};
const openStates=new Set(["ready","stale","planned","in_progress","inconclusive"]);
const historyStates=new Set(["completed","skipped"]);
export type QueueRank={bucket:number;base:number;unlocks:number;score:number;reason:string;order:number};
export function reviewQueue(steps:Step[],hosts:Host[],scope:QueueScope,view:QueueView,kind:QueueKind,query:string,allSteps:Step[]=steps){
 const names=new Map(hosts.map(h=>[h.id,`${h.label} ${h.address}`]));
 const scoped=steps.filter(s=>!s.automatic&&(!scope.hostId||s.hostId===scope.hostId)&&(!scope.endpoint||s.advice?.endpoint===scope.endpoint||s.key===`service:${scope.endpoint}`));
 const counts={next:0,blocked:0,history:0};
 for(const s of scoped){if(openStates.has(s.state))counts.next++;else if(s.state==="blocked")counts.blocked++;else if(historyStates.has(s.state))counts.history++;}
 const needle=query.trim().toLowerCase();
 const rows=scoped.filter(s=>view==="next"?openStates.has(s.state):view==="blocked"?s.state==="blocked":historyStates.has(s.state))
  .filter(s=>kind==="all"||kind==="context"&&!!s.advice||kind==="missing"&&!!s.advice?.dataGap||kind==="documentation"&&!!s.advice&&!s.advice.template)
  .filter(s=>!needle||[s.title,s.description,s.advice?.ruleId??"",s.hostId?names.get(s.hostId)??"":"assessment",s.advice?.endpoint??""].some(t=>t.toLowerCase().includes(needle)));
 const ranks=new Map(allSteps.map(s=>[s.id,s.rank]));
 const rank=(s:Step)=>ranks.get(s.id)!;
 rows.sort((a,b)=>view==="next"?rank(a).order-rank(b).order:view==="history"?(b.task?.id??0)-(a.task?.id??0)||a.id.localeCompare(b.id):a.waiting.length-b.waiting.length||a.id.localeCompare(b.id));
 return {rows,counts,ranks};
}
