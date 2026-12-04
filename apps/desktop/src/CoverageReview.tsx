import {useMemo,useState} from "react";
import type {Snapshot} from "./workbench";
import type {NativeReview} from "./native-review";
import {knowledgeCoverage} from "./knowledge-coverage";
import type {CoverageRow} from "./knowledge-coverage";
import {CatalogTopics} from "./CatalogTopics";
import {canonicalProtocol} from "./protocol-normalization";

type Filter="gaps"|"matched"|"conditional"|"generic-only"|"all";
const label=(s:CoverageRow["status"])=>s==="matched"?"Specialized match":s==="conditional"?"Catalogued, not matched":"Generic only";
export function CoverageReview({snapshot,review,hostId}:{snapshot:Snapshot;review:NativeReview;hostId?:string}){
 const [filter,setFilter]=useState<Filter>("gaps"),[page,setPage]=useState(0),[query,setQuery]=useState(""),[selected,setSelected]=useState(""),[notice,setNotice]=useState("");
 const rows=useMemo(()=>knowledgeCoverage(snapshot,review,hostId),[snapshot,review,hostId]);
 const hosts=useMemo(()=>new Map(snapshot.hosts.map(h=>[h.id,h.label||h.address])),[snapshot.hosts]);
 const matched=rows.filter(r=>r.status==="matched").length,conditional=rows.filter(r=>r.status==="conditional").length;
 const visible=rows.filter(r=>(filter==="all"||filter==="gaps"&&r.status!=="matched"||r.status===filter)&&[hosts.get(r.hostId),r.name,r.endpoint,...r.catalogIds].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
 const index=Math.min(page,Math.max(0,Math.ceil(visible.length/25)-1));
 const counts=useMemo(()=>{const result=new Map<string,{matched:number;conditional:number;generic_only:number}>();for(const r of rows){const key=canonicalProtocol(r.name)||"unknown";const c=result.get(key)??{matched:0,conditional:0,generic_only:0};if(r.status==="generic-only")c.generic_only++;else c[r.status]++;result.set(key,c);}return Array.from(result,([protocol,c])=>({protocol,...c})).sort((a,b)=>a.protocol.localeCompare(b.protocol));},[rows]);
 const copySummary=async()=>{try{await navigator.clipboard.writeText(JSON.stringify({schema_version:1,kind:"arx-coverage-summary",scope:hostId?"selected-machine":"workspace",open_endpoints:rows.length,protocols:counts,note:"Catalog coverage only; no host IDs, addresses, observations or evidence included. Protocol labels may still be sensitive."},null,2));setNotice("Aggregate coverage copied.");}catch{setNotice("Clipboard unavailable.");}};
 return <details className="pipe-detail"><summary>Knowledge coverage · {matched}/{rows.length} open endpoints matched</summary>
 <p className="subtle">{matched} specialized matches · {conditional} catalogued but unmatched · {rows.length-matched-conditional} generic only. Local review coverage, not vulnerability or certification coverage.</p>
 <div className="library-filters"><input aria-label="Search coverage" placeholder="Search machine, service or rule" value={query} onChange={e=>{setQuery(e.target.value);setPage(0);setSelected("");}} maxLength={200}/><select aria-label="Coverage filter" value={filter} onChange={e=>{setFilter(e.target.value as Filter);setPage(0);setSelected("");}}><option value="gaps">All gaps</option><option value="all">All endpoints</option><option value="conditional">Catalogued, not matched</option><option value="generic-only">Generic only</option><option value="matched">Specialized matches</option></select></div>
 <details className="pipe-detail"><summary>Aggregate protocol coverage</summary>{counts.map(c=><p key={c.protocol}><strong>{c.protocol}</strong> · {c.matched} matched · {c.conditional} conditional · {c.generic_only} generic</p>)}{!counts.length&&<p>No open endpoints.</p>}<p className="subtle">Copies aggregate counts for the current machine filter, not the text search. Protocol names can still be sensitive; no host labels, IP addresses, evidence or notes are included.</p><button type="button" onClick={()=>void copySummary()}>Copy aggregate JSON</button>{notice&&<p role="status">{notice}</p>}</details>
 {visible.slice(index*25,index*25+25).map(r=>{const key=JSON.stringify([r.hostId,r.endpoint]);return <article className="fact-history-entry" key={key}><strong>{hosts.get(r.hostId)??r.hostId} · {r.name} · {r.endpoint}</strong><p>{label(r.status)}{r.status==="matched"?` · ${r.matchedIds.length} specialized rule(s)`:""}</p>{r.catalogIds.length>0&&<><button type="button" aria-expanded={selected===key} onClick={()=>setSelected(selected===key?"":key)}>{selected===key?"Close references":"Read references"}</button>{selected===key&&<CatalogTopics key={key} entries={review.rules.filter(e=>r.catalogIds.includes(e.rule.id))} protocol={r.name} matchedIds={r.matchedIds}/>}</>}</article>;})}
 {!visible.length&&<p className="subtle">No endpoints in this view.</p>}{visible.length>25&&<div className="intake-actions"><button disabled={!index} onClick={()=>{setPage(index-1);setSelected("");}}>Previous</button><span>{index+1}/{Math.ceil(visible.length/25)}</span><button disabled={(index+1)*25>=visible.length} onClick={()=>{setPage(index+1);setSelected("");}}>Next</button></div>}</details>;
}
