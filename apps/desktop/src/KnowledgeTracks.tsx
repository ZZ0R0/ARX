import {useMemo,useState} from "react";
type Topic={id:string;title:string};
type Track={id:string;title:string;rule_ids:string[];scope:string;gap:string};
type Platform={schema_version:1;providers:{name:string;reference:string}[];tracks:Track[];tools:{name:string;purpose:string;reference:string;integration:string}[]};
const files=import.meta.glob("../../../knowledge/platform/index.json",{eager:true,import:"default"}) as Record<string,Platform>;
const platform=files["../../../knowledge/platform/index.json"];
export function KnowledgeTracks({available,onCourse}:{available:Topic[];onCourse:(id:string)=>void}){
 const [query,setQuery]=useState("");
 const [toolQuery,setToolQuery]=useState("");
 const toolWords=toolQuery.toLowerCase().trim().split(/\s+/).filter(Boolean);
 const visibleTools=platform.tools.filter(t=>toolWords.every(w=>`${t.name} ${t.purpose} ${t.integration}`.toLowerCase().includes(w)));
 const index=useMemo(()=>new Map(available.map(t=>[t.id,t.title])),[available]);
 const words=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
 const tracks=platform.tracks.filter(t=>words.every(w=>`${t.title} ${t.scope} ${t.gap} ${t.rule_ids.map(id=>index.get(id)??id).join(" ")}`.toLowerCase().includes(w)));
 const mapped=new Set(platform.tracks.flatMap(t=>t.rule_ids));
 return <><details className="library-details"><summary>Learning tracks & gaps</summary><p className="subtle">ARX's own thematic index. This is not a map of official exam objectives, individual labs or a certification completion score.</p><p>{available.filter(t=>mapped.has(t.id)).length} of {available.length} active topics mapped to the thematic index. Local extension topics may be unmapped.</p><input aria-label="Search learning tracks" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search learning tracks" maxLength={200}/>{tracks.map(t=><details key={t.id} className="record"><summary>{t.title} · {t.rule_ids.filter(id=>index.has(id)).length}/{t.rule_ids.length} listed topics available</summary><p>{t.scope}</p><p className="subtle">Remaining gap: {t.gap}</p>{t.rule_ids.map(id=><div key={id}>{index.has(id)?<button className="quiet-action" onClick={()=>onCourse(id)}>{index.get(id)}</button>:<span className="subtle">Unavailable: {id}</span>}</div>)}</details>)}{!tracks.length&&<p>No track matches.</p>}<details><summary>Official provider references</summary>{platform.providers.map(p=><p key={p.name}><strong>{p.name}</strong><br/><span style={{overflowWrap:"anywhere"}}>{p.reference}</span></p>)}</details></details>
 <details className="library-details"><summary>Tool documentation & integration status</summary><p className="subtle">Independent reference list. Entries never launch tools or recommend modules.</p><input aria-label="Search tool references" value={toolQuery} maxLength={200} onChange={e=>setToolQuery(e.target.value)} placeholder="Search tools or integration status"/><p>{visibleTools.length} of {platform.tools.length} references</p>{visibleTools.map(t=><article className="record" key={t.name}><strong>{t.name}</strong><p>{t.purpose} · {t.integration}</p><small style={{overflowWrap:"anywhere"}}>{t.reference}</small></article>)}</details></>;
}
