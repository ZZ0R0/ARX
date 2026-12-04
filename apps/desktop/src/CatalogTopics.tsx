import {useState} from "react";
import {CourseDocument} from "./CourseDocument";
import type {RegisteredRule} from "./native-review";
import {canonicalProtocol} from "./protocol-normalization";

// A protocol-specific document is available independently of native rule activation.
export function CatalogTopics({entries,protocol,matchedIds=[]}:{entries:RegisteredRule[];protocol:string;matchedIds?:string[]}){
 const [selected,setSelected]=useState("");
 const [mode,setMode]=useState<"course"|"cheatsheet">("course");
 const label=canonicalProtocol(protocol);
 const topics=entries.filter(e=>e.rule.protocols.some(p=>canonicalProtocol(p)===label)).sort((a,b)=>a.rule.course.title.localeCompare(b.rule.course.title));
 const current=topics.find(e=>e.rule.id===selected)??topics[0];
 const matched=new Set(matchedIds);
 return <div className="catalog-topics">
 {!current?<p className="subtle">No protocol-specific course in the active catalog. General guides remain available in Library.</p>:<>
 <label>Topic<select value={current.rule.id} onChange={e=>{setSelected(e.target.value);setMode("course");}}>{topics.map(e=><option key={e.rule.id} value={e.rule.id}>{e.rule.course.title}</option>)}</select></label>
 <p className="subtle">{matched.has(current.rule.id)?"Current native rule match":"Reference only; not a current rule match"} · {current.origin} · {current.rule.revision}</p>
 <div className="library-tabs"><button type="button" aria-pressed={mode==="course"||!current.cheatsheet_markdown} onClick={()=>setMode("course")}>Course</button><button type="button" aria-pressed={mode==="cheatsheet"&&!!current.cheatsheet_markdown} disabled={!current.cheatsheet_markdown} onClick={()=>setMode("cheatsheet")}>Cheatsheet</button></div>
 <CourseDocument source={mode==="cheatsheet"&&current.cheatsheet_markdown?current.cheatsheet_markdown:current.course_markdown}/>
 <details className="pipe-detail"><summary>Sources</summary><p>{current.rule.course.source}</p><p>{current.rule.course.htb}</p><p className="subtle">{current.rule.mitre.length?`Editorial ATT&CK links: ${current.rule.mitre.join(", ")}`:"No direct ATT&CK mapping claimed."}</p><small>SHA-256: {current.digest}</small></details>
 </>}
 </div>;
}
