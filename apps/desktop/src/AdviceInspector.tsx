import {useState} from "react";
import {courseMarkdown,cheatsheetMarkdown} from "./advice-catalog";
import {CourseDocument} from "./CourseDocument";
import type {Advice} from "./context-intelligence";
export function AdviceInspector({advice:a,demo=false}:{advice:Advice;demo?:boolean}){
 const [authorized,setAuthorized]=useState(false),[copyStatus,setCopyStatus]=useState("");
 const copy=async()=>{if(!authorized||!a.template?.command)return;try{await navigator.clipboard.writeText(a.template.command);setCopyStatus("Copied");}catch{setCopyStatus("Clipboard unavailable. Select the command and copy manually.");}};
 return <section className="advice-inspector">
 <div className="advice-meta"><span>CONTEXT RULE</span><strong>{a.priority}/100</strong></div><p>{a.priorityReason}</p><small>{a.ruleId} · revision {a.revision}</small>
 <h3>Parameters & provenance</h3><div className="advice-bindings">{a.bindings.map((b,i)=><div key={i}><small>{b.name}</small><strong>{b.value}</strong><span>{b.source}</span></div>)}</div>
 <h3>Command template</h3>{a.template?<><p>{a.template.title}</p><code className="advice-command">{a.template.syntax}</code>{demo?<><p className="subtle">Synthetic example — preview only, no connection is intended.</p>{a.template.command&&<code className="advice-command">{a.template.command}</code>}{a.template.missing.length>0&&<p className="pipe-warning">Unresolved: {a.template.missing.join("; ")}</p>}</>:a.template.missing.length?<div className="pipe-warning">Unresolved: {a.template.missing.join("; ")}. No command generated.</div>:<><label className="advice-confirm"><input type="checkbox" checked={authorized} onChange={e=>{setAuthorized(e.target.checked);setCopyStatus("");}}/> I have confirmed that this endpoint and check are in the authorized scope.</label>{authorized&&<><textarea aria-label="Resolved command" className="advice-command" readOnly value={a.template.command??""} rows={3}/><button type="button" onClick={()=>void copy()}>Copy command</button>{copyStatus&&<small role="status">{copyStatus}</small>}</>}</>}<p className="subtle">{a.template.note}</p></>:<p className="subtle">This review uses recorded evidence and documentation; no command is needed.</p>}
 <h3>Expected observations</h3><ul>{a.expected.map(x=><li key={x}>{x}</li>)}</ul>
 <details className="advice-course" open><summary>Course · {a.course.title}</summary>{courseMarkdown(a.ruleId)?<CourseDocument source={courseMarkdown(a.ruleId)!}/>:<p>{a.course.concept}</p>}</details>
 {cheatsheetMarkdown(a.ruleId)&&<details className="advice-course"><summary>Cheatsheet · Quick reference</summary><CourseDocument source={cheatsheetMarkdown(a.ruleId)!}/></details>}<h3>ATT&amp;CK references</h3>{a.mitre.length?<div className="advice-source">{a.mitre.map(id=><code key={id}>{`https://attack.mitre.org/techniques/${id.replace(".","/")}/`}</code>)}<small>Related knowledge only; the rule does not establish that an adversarial technique occurred.</small></div>:<p className="subtle">No direct ATT&amp;CK mapping claimed for this configuration review.</p>}
 </section>;
}
