import {DependencyReview} from "./DependencyReview";
import {FileIntegrityReview} from "./FileIntegrityReview";
import {CaptureReview} from "./CaptureReview";
import {HttpPolicyReview} from "./HttpPolicyReview";
import {SystemdReview} from "./SystemdReview";
import {AccessMatrixReview} from "./AccessMatrixReview";
import {CertificateTrustReview} from "./CertificateTrustReview";
import {PolicyControlsReview} from "./PolicyControlsReview";
import type {ReviewedReportAttachment} from "./OfflineReports";
import {VersionReview} from "./VersionReview";
import {BaselineReview} from "./BaselineReview";
import {useState} from "react";
import {MetadataRevisionComparison} from "./MetadataRevisionComparison";
import {EvidenceCalculator} from "./EvidenceCalculator";
import {CourseDocument} from "./CourseDocument";
import type {Advice} from "./context-intelligence";
export function AdviceInspector({advice:a,workspaceId,demo=false,readOnly=false,onAttach}:{advice:Advice;workspaceId:string;demo?:boolean;readOnly?:boolean;onAttach?:(attachment:ReviewedReportAttachment)=>Promise<void>}){
 const [authorized,setAuthorized]=useState(false),[copyStatus,setCopyStatus]=useState("");
 const copy=async()=>{if(readOnly||!authorized||!a.template?.command)return;try{await navigator.clipboard.writeText(a.template.command);setCopyStatus("Copied");}catch{setCopyStatus("Clipboard unavailable. Select the command and copy manually.");}};
 return <section className="advice-inspector">
 <div className="advice-meta"><span>CONTEXT RULE</span><strong>{a.priority}/100</strong></div><p>{a.priorityReason}</p><small>{a.ruleId} · revision {a.revision} · {a.origin}</small>
 <details className="advice-course"><summary>Parameters & provenance</summary><div className="advice-bindings">{a.bindings.map((b,i)=><div key={i}><small>{b.name}</small><strong>{b.value}</strong><span>{b.source}</span></div>)}</div></details>
 <h3>Command template</h3>{a.template?<><p>{a.template.title}</p><code className="advice-command">{a.template.syntax}</code>{demo?<><p className="subtle">Synthetic example — preview only, no connection is intended.</p>{a.template.command&&<code className="advice-command">{a.template.command}</code>}{a.template.missing.length>0&&<p className="pipe-warning">Unresolved: {a.template.missing.join("; ")}</p>}</>:a.template.missing.length?<div className="pipe-warning">Unresolved: {a.template.missing.join("; ")}. No command generated.</div>:<><label className="advice-confirm"><input type="checkbox" checked={authorized&&!readOnly} disabled={readOnly} onChange={e=>{setAuthorized(e.target.checked);setCopyStatus("");}}/> I have confirmed that this endpoint and check are in the authorized scope.</label>{authorized&&!readOnly&&<><textarea aria-label="Resolved command" className="advice-command" readOnly value={a.template.command??""} rows={3}/><button type="button" onClick={()=>void copy()}>Copy command</button>{copyStatus&&<small role="status">{copyStatus}</small>}</>}</>}<p className="subtle">{a.template.note}</p></>:<p className="subtle">This review uses recorded evidence and documentation; no command is needed.</p>}
 {["ssh-configuration-review","web-app-configuration","database-config-review","container-config-review","endpoint-config-boundary"].includes(a.ruleId)&&<><BaselineReview key={`${a.hostId}:${a.id}`}/><PolicyControlsReview disabled={readOnly} onAttach={demo?undefined:onAttach}/></>}
 {["host-group-provenance","host-resource-ownership","host-configuration-ownership","directory-membership-evidence","app-principal-boundary","endpoint-application-boundary","endpoint-share-boundary"].includes(a.ruleId)&&<AccessMatrixReview key={`${a.hostId}:${a.id}`} disabled={readOnly} onAttach={demo?undefined:onAttach}/>}
 {["host-configuration-ownership","ssh-configuration-review","container-config-review"].includes(a.ruleId)&&<SystemdReview key={`${a.hostId}:${a.id}`} disabled={readOnly} onAttach={demo?undefined:onAttach}/>}
 {["http-headers","http-record-review","web-app-configuration"].includes(a.ruleId)&&<HttpPolicyReview key={`${a.hostId}:${a.id}`} disabled={readOnly} onAttach={demo?undefined:onAttach}/>}
 {["fingerprint","dns-role","rpc-service-boundary","http-record-review"].includes(a.ruleId)&&<CaptureReview key={`${a.hostId}:${a.id}`} disabled={readOnly} onAttach={demo?undefined:onAttach}/>}
 {["host-resource-ownership","smb-file-relation"].includes(a.ruleId)&&<FileIntegrityReview key={`${a.hostId}:${a.id}`} disabled={readOnly} onAttach={demo?undefined:onAttach}/>}
 {a.ruleId==="app-dependency-boundary"&&<DependencyReview key={`${a.hostId}:${a.id}`} disabled={readOnly} onAttach={demo?undefined:onAttach}/>}
 {a.ruleId==="version-source-gap"&&<VersionReview key={`${a.hostId}:${a.id}`}/>}
 {!demo&&a.metadataKind==="certificate"&&<CertificateTrustReview key={`${a.hostId}:${a.id}`} disabled={readOnly} onAttach={onAttach}/>}
 {a.metadataKind&&<EvidenceCalculator key={a.metadataKind} kind={a.metadataKind} records={a.metadataRecords??[]}/>}
 {!demo&&a.metadataRecords&&<MetadataRevisionComparison workspaceId={workspaceId} records={a.metadataRecords}/>}
 <details className="advice-course"><summary>Expected observations</summary><ul>{a.expected.map(x=><li key={x}>{x}</li>)}</ul></details>
 <details className="advice-course"><summary>Course · {a.course.title}</summary>{a.courseDocument?<CourseDocument source={a.courseDocument}/>:<p>{a.course.concept}</p>}</details>
 {a.cheatsheetDocument&&<details className="advice-course"><summary>Cheatsheet · Quick reference</summary><CourseDocument source={a.cheatsheetDocument}/></details>}<details className="advice-course"><summary>ATT&amp;CK references</summary>{a.mitre.length?<div className="advice-source">{a.mitre.map(id=><code key={id}>{`https://attack.mitre.org/techniques/${id.replace(".","/")}/`}</code>)}<small>Related knowledge only; the rule does not establish that an adversarial technique occurred.</small></div>:<p className="subtle">No direct ATT&amp;CK mapping claimed for this configuration review.</p>}</details>
 </section>;
}
