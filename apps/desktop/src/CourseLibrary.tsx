import {useEffect,useMemo,useRef,useState} from "react";
import {KnowledgeTracks} from "./KnowledgeTracks";
import {ReviewPackImport} from "./ReviewPackImport";
import {loadReviewCatalog} from "./native-review";
import type {ReviewCatalog} from "./native-review";
import {CourseDocument} from "./CourseDocument";
import {canonicalProtocol} from "./protocol-normalization";
import {runtimeError} from "./runtime";
import "./library.css";

export function CourseLibrary({observed,onReference,onAdvisory}:{observed:string[];onReference:(id:string)=>void;onAdvisory:()=>void}){
 const [catalog,setCatalog]=useState<ReviewCatalog|null>(null),[error,setError]=useState("");
 const [query,setQuery]=useState(""),[protocol,setProtocol]=useState(""),[contextOnly,setContextOnly]=useState(false),[selected,setSelected]=useState("");
 const [referenceOnly,setReferenceOnly]=useState(false);
 const [document,setDocument]=useState<"course"|"cheatsheet">("course");
 const generation=useRef(0); const reading=useRef<HTMLElement|null>(null);
 const reload=async()=>{const ticket=++generation.current;setError("");try{const result=await loadReviewCatalog();if(ticket===generation.current)setCatalog(result);}catch(e){if(ticket===generation.current)setError(runtimeError(e));}};
 useEffect(()=>{void reload();return()=>{generation.current++;};},[]);
 const protocols=useMemo(()=>Array.from(new Set((catalog?.rules??[]).flatMap(e=>e.rule.protocols.map(canonicalProtocol)))).sort(),[catalog]);
 const observedSet=useMemo(()=>new Set(observed.map(canonicalProtocol)),[observed]);
 const index=useMemo(()=>(catalog?.rules??[]).map(e=>{const r=e.rule;const labels=Array.from(new Set(r.protocols.map(canonicalProtocol)));const haystack=[r.id,r.title,r.course.title,r.course.concept,...labels,...r.mitre,e.course_markdown,e.cheatsheet_markdown??""].join(" ").toLowerCase();return {entry:e,labels,haystack};}).sort((a,b)=>a.entry.rule.course.title.localeCompare(b.entry.rule.course.title)),[catalog]);
 const statistics=useMemo(()=>({references:new Set(index.flatMap(x=>x.entry.rule.mitre)).size,referenced:index.filter(x=>x.entry.rule.mitre.length>0).length,cheatsheets:index.filter(x=>!!x.entry.cheatsheet_markdown).length}),[index]);
 const filtered=useMemo(()=>{const words=query.trim().toLowerCase().split(/\s+/);return index.filter(x=>(!protocol||x.labels.includes(protocol))&&(!contextOnly||x.labels.some(p=>observedSet.has(p)))&&(!referenceOnly||x.entry.rule.mitre.length>0)&&words.every(w=>x.haystack.includes(w))).map(x=>x.entry);},[index,query,protocol,contextOnly,observedSet,referenceOnly]);
 const current=filtered.find(e=>e.rule.id===selected)??filtered[0];

 return <div className="course-library">
  <div className="library-heading"><div><h2>Learn at your own pace.</h2><p className="subtle">Local courses and quick references, independent of the current investigation.</p></div><button className="quiet-action" onClick={()=>void reload()}>Refresh</button></div>
  {error&&<div className="error" role="alert">{error}</div>}
  <div className="library-filters"><input aria-label="Search courses" placeholder="Search topics, protocols or ATT&CK IDs" value={query} onChange={e=>setQuery(e.target.value)} maxLength={200}/><select aria-label="Protocol" value={protocol} onChange={e=>setProtocol(e.target.value)}><option value="">All protocols</option>{protocols.map(x=><option key={x}>{x}</option>)}</select>{(observedSet.size>0||contextOnly)&&<label className="checkline"><input type="checkbox" checked={contextOnly} onChange={e=>setContextOnly(e.target.checked)}/> Observed services only</label>}</div>
  {catalog&&<details className="library-details"><summary>Catalog quality · {catalog.rules.length} topics</summary><p>{protocols.length} normalized protocol labels · {statistics.cheatsheets} cheatsheets · {statistics.referenced} topics with {statistics.references} distinct ATT&amp;CK references.</p><p className="subtle">These are active catalog counts, not certification or technique coverage. Reference IDs are editorial links, not validated findings.</p><label className="checkline"><input type="checkbox" checked={referenceOnly} onChange={e=>setReferenceOnly(e.target.checked)}/> Only topics with ATT&amp;CK references</label>{catalog.warnings.length>0&&<p className="pipe-warning">{catalog.warnings.length} registry warning(s). Inspect local packs below.</p>}</details>}
  {(query||protocol||contextOnly||referenceOnly)&&<button className="quiet-action" onClick={()=>{setQuery("");setProtocol("");setContextOnly(false);setReferenceOnly(false);}}>Clear filters</button>}
  <div className="library-split"><aside className="library-index" aria-label="Courses"><p className="subtle">{catalog?`${filtered.length} of ${catalog.rules.length} topics`:"Loading courses…"}</p>{filtered.map(e=><button type="button" className={`library-topic ${e.rule.id===current?.rule.id?"selected":""}`} aria-pressed={e.rule.id===current?.rule.id} key={e.rule.id} onClick={()=>{setSelected(e.rule.id);setDocument("course");}}><strong>{e.rule.course.title}</strong><small>{e.rule.protocols.length?e.rule.protocols.join(" · "):"General"}</small></button>)}{catalog&&!filtered.length&&<p>No courses match. Change the filters.</p>}</aside>
  <article className="library-reading" ref={reading}>{current?<><div className="library-reading-head"><div><p className="subtle">{current.origin} · {current.rule.revision}</p><h2>{current.rule.course.title}</h2></div><div className="library-tabs"><button aria-pressed={document==="course"||!current.cheatsheet_markdown} onClick={()=>setDocument("course")}>Course</button><button aria-pressed={document==="cheatsheet"&&!!current.cheatsheet_markdown} disabled={!current.cheatsheet_markdown} onClick={()=>setDocument("cheatsheet")}>Cheatsheet</button></div></div><CourseDocument key={`${current.rule.id}:${document}`} source={document==="cheatsheet"&&current.cheatsheet_markdown?current.cheatsheet_markdown:current.course_markdown}/><details className="library-details"><summary>Sources & revision</summary><p>{current.rule.course.source}</p><p>{current.rule.course.htb}</p><p className="subtle">SHA-256: {current.digest}</p>{current.rule.mitre.length>0&&<><p>Related ATT&amp;CK references (not an observed technique):</p>{current.rule.mitre.map(id=><button className="quiet-action" key={id} onClick={()=>onReference(id)}>{id} in reference library</button>)}</>}</details></>:<p className="subtle">Select a course to read it here.</p>}</article></div>
  <KnowledgeTracks available={index.map(x=>({id:x.entry.rule.id,title:x.entry.rule.course.title}))} onCourse={id=>{setQuery("");setProtocol("");setContextOnly(false);setReferenceOnly(false);setSelected(id);setDocument("course");reading.current?.scrollIntoView({block:"start"});}}/>
  <details className="library-details"><summary>Public vulnerability references</summary><p className="subtle">Local CVE bundles are now persistent per assessment. Search by an explicitly chosen advisory ID; no automatic finding is created.</p><button className="quiet-action" onClick={onAdvisory}>Open advisory reference library</button></details>
  <details className="library-details"><summary>Manage local course packs</summary><p className="subtle">{catalog?.directory??"Local configuration directory"}</p><ReviewPackImport disabled={false} onInstalled={reload}/>{catalog?.warnings.map((w,i)=><p className="pipe-warning" key={i}>{w}</p>)}</details>
 </div>;
}
