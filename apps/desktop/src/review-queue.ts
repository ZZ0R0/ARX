import type {Step} from "./pipeline-engine";
import type {Host} from "./workbench";

export type QueueView="next"|"blocked"|"history";
export type QueueKind="all"|"context"|"missing"|"documentation";
export type QueueScope={hostId?:string|null;endpoint?:string|null};
const openStates=new Set(["ready","stale","planned","in_progress","inconclusive"]);
const historyStates=new Set(["completed","skipped"]);
export type QueueRank={bucket:number;base:number;unlocks:number;score:number;reason:string};
// Rank documentation work only. Count direct blocked reviews whose last prerequisite
// is this step. Do not infer access, exploitability, or any target relationship.
export function reviewRanks(steps:Step[]):Map<string,QueueRank>{
 const unlocks=new Map<string,number>();
 for(const s of steps)if(s.state==="blocked"&&s.waiting.length===1){const id=s.waiting[0];unlocks.set(id,(unlocks.get(id)??0)+1);}
 const ranks=new Map<string,QueueRank>();
 for(const s of steps){
  const bucket=s.state==="in_progress"?0:s.state==="stale"?1:s.state==="inconclusive"?2:s.state==="planned"?3:4;
  const base=s.advice?.priority??(s.key==="inventory"?100:40),count=unlocks.get(s.id)??0;
  const bonus=Math.min(12,count*4);
  const reason=[s.state==="in_progress"?"Resume current review":s.state==="stale"?"Refresh outdated review":s.state==="inconclusive"?"Resolve inconclusive review":s.state==="planned"?"Resume planned review":"Available review",`Information priority ${base}`,count?`Last prerequisite for ${count} blocked review${count===1?"":"s"} (+${bonus})`:"No direct review unlocked"].join(" · ");
  ranks.set(s.id,{bucket,base,unlocks:count,score:base+bonus,reason});
 }
 return ranks;
}
export function reviewQueue(steps:Step[],hosts:Host[],scope:QueueScope,view:QueueView,kind:QueueKind,query:string,allSteps:Step[]=steps){
 const names=new Map(hosts.map(h=>[h.id,`${h.label} ${h.address}`]));
 const scoped=steps.filter(s=>!s.automatic&&(!scope.hostId||s.hostId===scope.hostId)&&(!scope.endpoint||s.advice?.endpoint===scope.endpoint||s.key===`service:${scope.endpoint}`));
 const counts={next:0,blocked:0,history:0};
 for(const s of scoped){if(openStates.has(s.state))counts.next++;else if(s.state==="blocked")counts.blocked++;else if(historyStates.has(s.state))counts.history++;}
 const needle=query.trim().toLowerCase();
 const rows=scoped.filter(s=>view==="next"?openStates.has(s.state):view==="blocked"?s.state==="blocked":historyStates.has(s.state))
  .filter(s=>kind==="all"||kind==="context"&&!!s.advice||kind==="missing"&&!!s.advice?.dataGap||kind==="documentation"&&!!s.advice&&!s.advice.template)
  .filter(s=>!needle||[s.title,s.description,s.advice?.ruleId??"",s.hostId?names.get(s.hostId)??"":"assessment",s.advice?.endpoint??""].some(t=>t.toLowerCase().includes(needle)));
 const ranks=reviewRanks(allSteps);
 const rank=(s:Step)=>ranks.get(s.id)!;
 rows.sort((a,b)=>view==="next"?rank(a).bucket-rank(b).bucket||rank(b).score-rank(a).score||a.id.localeCompare(b.id):view==="history"?(b.task?.id??0)-(a.task?.id??0)||a.id.localeCompare(b.id):a.waiting.length-b.waiting.length||a.id.localeCompare(b.id));
 return {rows,counts,ranks};
}
