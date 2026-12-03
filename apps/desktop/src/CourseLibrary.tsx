import {useEffect,useMemo,useRef,useState} from "react";
import {ReviewPackImport} from "./ReviewPackImport";
import {loadReviewCatalog} from "./native-review";
import type {ReviewCatalog} from "./native-review";
import {CourseDocument} from "./CourseDocument";
import {canonicalProtocol} from "./protocol-normalization";
import {runtimeError} from "./runtime";
import "./library.css";

export function CourseLibrary({observed,onReference}:{observed:string[];onReference:(id:string)=>void}){
 const [catalog,setCatalog]=useState<ReviewCatalog|null>(null),[error,setError]=useState("");
 const [query,setQuery]=useState(""),[protocol,setProtocol]=useState(""),[contextOnly,setContextOnly]=useState(false),[selected,setSelected]=useState("");
 const [document,setDocument]=useState<"course"|"cheatsheet">("course");
 const generation=useRef(0);
 const reload=async()=>{const ticket=++generation.current;setError("");try{const result=await loadReviewCatalog();if(ticket===generation.current)setCatalog(result);}catch(e){if(ticket===generation.current)setError(runtimeError(e));}};
 useEffect(()=>{void reload();return()=>{generation.current++;};},[]);
 const protocols=useMemo(()=>Array.from(new Set((catalog?.rules??[]).flatMap(e=>e.rule.protocols.map(canonicalProtocol)))).sort(),[catalog]);
 const observedSet=new Set(observed.map(canonicalProtocol));
 const filtered=(catalog?.rules??[]).filter(e=>{const r=e.rule;const labels=r.protocols.map(canonicalProtocol);const haystack=[r.id,r.title,r.course.title,r.course.concept,...labels,...r.mitre,e.course_markdown,e.cheatsheet_markdown??""].join(" ").toLowerCase();return (!protocol||labels.includes(protocol))&&(!contextOnly||labels.some(x=>observedSet.has(x)))&&query.trim().toLowerCase().split(/\s+/).every(word=>haystack.includes(word));}).sort((a,b)=>a.rule.course.title.localeCompare(b.rule.course.title));
 const current=filtered.find(e=>e.rule.id===selected)??filtered[0];

 return <div className="course-library">
  <div className="library-heading"><div><h2>Learn at your own pace.</h2><p className="subtle">Local courses and quick references, independent of the current investigation.</p></div><button className="quiet-action" onClick={()=>void reload()}>Refresh</button></div>
  {error&&<div className="error" role="alert">{error}</div>}
  <div className="library-filters"><input aria-label="Search courses" placeholder="Search topics, protocols or ATT&CK IDs" value={query} onChange={e=>setQuery(e.target.value)} maxLength={200}/><select aria-label="Protocol" value={protocol} onChange={e=>setProtocol(e.target.value)}><option value="">All protocols</option>{protocols.map(x=><option key={x}>{x}</option>)}</select>{observedSet.size>0&&<label className="checkline"><input type="checkbox" checked={contextOnly} onChange={e=>setContextOnly(e.target.checked)}/> Observed services only</label>}</div>
  <div className="library-split"><aside className="library-index" aria-label="Courses"><p className="subtle">{catalog?`${filtered.length} of ${catalog.rules.length} topics`:"Loading courses…"}</p>{filtered.map(e=><button type="button" className={`library-topic ${e.rule.id===current?.rule.id?"selected":""}`} aria-pressed={e.rule.id===current?.rule.id} key={e.rule.id} onClick={()=>{setSelected(e.rule.id);setDocument("course");}}><strong>{e.rule.course.title}</strong><small>{e.rule.protocols.length?e.rule.protocols.join(" · "):"General"}</small></button>)}{catalog&&!filtered.length&&<p>No courses match. Change the filters.</p>}</aside>
  <article className="library-reading">{current?<><div className="library-reading-head"><div><p className="subtle">{current.origin} · {current.rule.revision}</p><h2>{current.rule.course.title}</h2></div><div className="library-tabs"><button aria-pressed={document==="course"||!current.cheatsheet_markdown} onClick={()=>setDocument("course")}>Course</button><button aria-pressed={document==="cheatsheet"&&!!current.cheatsheet_markdown} disabled={!current.cheatsheet_markdown} onClick={()=>setDocument("cheatsheet")}>Cheatsheet</button></div></div><CourseDocument key={`${current.rule.id}:${document}`} source={document==="cheatsheet"&&current.cheatsheet_markdown?current.cheatsheet_markdown:current.course_markdown}/><details className="library-details"><summary>Sources & revision</summary><p>{current.rule.course.source}</p><p>{current.rule.course.htb}</p><p className="subtle">SHA-256: {current.digest}</p>{current.rule.mitre.length>0&&<><p>Related ATT&amp;CK references (not an observed technique):</p>{current.rule.mitre.map(id=><button className="quiet-action" key={id} onClick={()=>onReference(id)}>{id} in reference library</button>)}</>}</details></>:<p className="subtle">Select a course to read it here.</p>}</article></div>
  <details className="library-details"><summary>Manage local course packs</summary><p className="subtle">{catalog?.directory??"Local configuration directory"}</p><ReviewPackImport disabled={false} onInstalled={reload}/>{catalog?.warnings.map((w,i)=><p className="pipe-warning" key={i}>{w}</p>)}</details>
 </div>;
}
