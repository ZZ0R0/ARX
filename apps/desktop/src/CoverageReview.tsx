import {useMemo,useState} from "react";
import type {Snapshot} from "./workbench";
import type {NativeReview} from "./native-review";
import {knowledgeCoverage} from "./knowledge-coverage";
export function CoverageReview({snapshot,review,hostId}:{snapshot:Snapshot;review:NativeReview;hostId?:string}){
 const [all,setAll]=useState(false),[page,setPage]=useState(0);
 const rows=useMemo(()=>knowledgeCoverage(snapshot,review,hostId),[snapshot,review,hostId]);
 const hosts=useMemo(()=>new Map(snapshot.hosts.map(h=>[h.id,h.label||h.address])),[snapshot.hosts]);
 const matched=rows.filter(r=>r.status==="matched").length,conditional=rows.filter(r=>r.status==="conditional").length;
 const visible=all?rows:rows.filter(r=>r.status!=="matched"),index=Math.min(page,Math.max(0,Math.ceil(visible.length/25)-1));
 return <details className="pipe-detail"><summary>Knowledge coverage · {matched}/{rows.length} open endpoints matched</summary>
 <p className="subtle">{matched} specialized matches · {conditional} catalogued but unmatched · {rows.length-matched-conditional} generic only. This is coverage of local review rules, not a vulnerability or certification coverage measure.</p>
 <label className="checkline"><input type="checkbox" checked={all} onChange={e=>{setAll(e.target.checked);setPage(0);}}/> Include matched endpoints</label>
 {visible.slice(index*25,index*25+25).map(r=><article className="fact-history-entry" key={JSON.stringify([r.hostId,r.endpoint])}><strong>{hosts.get(r.hostId)??r.hostId} · {r.name} · {r.endpoint}</strong><p>{r.status==="matched"?`${r.matchedIds.length} specialized rule(s) matched`:r.status==="conditional"?"Specialized rules available; current predicates did not match":"No protocol-specific rule in active catalog; generic review remains available"}</p>{r.catalogIds.length>0&&<small>Catalog: {r.catalogIds.join(", ")}</small>}</article>)}
 {!visible.length&&<p className="subtle">No endpoints in this view.</p>}{visible.length>25&&<div className="intake-actions"><button disabled={!index} onClick={()=>setPage(index-1)}>Previous</button><span>{index+1}/{Math.ceil(visible.length/25)}</span><button disabled={(index+1)*25>=visible.length} onClick={()=>setPage(index+1)}>Next</button></div>}</details>;
}
