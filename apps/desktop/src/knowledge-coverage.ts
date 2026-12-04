import type {Snapshot,Service} from "./workbench";
import type {NativeReview} from "./native-review";
import {canonicalProtocol} from "./protocol-normalization";
export type CoverageRow={hostId:string;endpoint:string;name:string;catalogIds:string[];matchedIds:string[];status:"matched"|"conditional"|"generic-only"};
export function knowledgeCoverage(snapshot:Snapshot,review:NativeReview,hostId?:string):CoverageRow[]{
 const byProtocol=new Map<string,Set<string>>();
 const specialized=new Set<string>();
 for(const entry of review.rules){const r=entry.rule;if(!r.protocols.length)continue;specialized.add(r.id);for(const raw of r.protocols){const protocol=canonicalProtocol(raw),ids=byProtocol.get(protocol)??new Set<string>();ids.add(r.id);byProtocol.set(protocol,ids);}}
 const key=(host:string,endpoint:string)=>JSON.stringify([host,endpoint]);
 const matches=new Map<string,Set<string>>();
 for(const m of review.matches){if(!specialized.has(m.rule_id))continue;const k=key(m.host_id,m.endpoint),ids=matches.get(k)??new Set<string>();ids.add(m.rule_id);matches.set(k,ids);}
 const endpoint=(s:Service)=>`${s.transport}:${s.port}`;
 return snapshot.services.filter(s=>s.state==="open"&&(!hostId||s.host_id===hostId)).map(s=>{
  const catalogIds=[...(byProtocol.get(canonicalProtocol(s.name))??[])].sort();
  const matchedIds=[...(matches.get(key(s.host_id,endpoint(s)))??[])].filter(id=>catalogIds.includes(id)).sort();
  const status:CoverageRow["status"]=matchedIds.length?"matched":catalogIds.length?"conditional":"generic-only";
  return {hostId:s.host_id,endpoint:endpoint(s),name:s.name||"Unknown",catalogIds,matchedIds,status};
 }).sort((a,b)=>a.hostId.localeCompare(b.hostId)||a.endpoint.localeCompare(b.endpoint));
}
