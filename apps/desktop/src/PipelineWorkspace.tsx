import {OfflineReports} from "./OfflineReports";
import type {ReviewedReportAttachment} from "./OfflineReports";
import {dnsCollector} from "./dns-collector";
import {httpCollector} from "./http-collector";
import {useEffect,useMemo,useRef,useState} from "react";
import type {FormEvent} from "react";
import {invoke} from "@tauri-apps/api/core";
import {ReactFlow,Background,Controls,MiniMap,Position,MarkerType} from "@xyflow/react";
import type {Node,Edge} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import type {Snapshot} from "./workbench";
import {api} from "./workbench";
import {graphApi,entityKinds} from "./graph-api";
import type {GraphSnapshot} from "./graph-api";
import {buildPipeline,lanes,planNotes,terminal} from "./pipeline-engine";
import type {Step,StepState} from "./pipeline-engine";
import {demoChoices} from "./pipeline-demo";
import type {DemoKind} from "./pipeline-demo";
import {runtimeError} from "./runtime";
import "./pipeline.css";
import {AdviceInspector} from "./AdviceInspector";
import "./intelligence.css";
import {FactCanvas} from "./FactCanvas";
import type {FactSelection} from "./FactCanvas";
import {FactIntake} from "./FactIntake";
import {FactInspector} from "./FactInspector";
import {ScanIntake} from "./ScanIntake";
import {ReviewPackImport} from "./ReviewPackImport";
import "./unified.css";
import {nativeReview} from "./native-review";
import type {NativeReview} from "./native-review";
import {loadAssessment} from "./assessment";
import type {AccessSnapshot} from "./assessment";
import {reviewQueue} from "./review-queue";
import {CoverageReview} from "./CoverageReview";
import type {QueueView,QueueKind} from "./review-queue";

type Evidence={id:string;name:string;investigation_id:number|null;sha256:string};
type Props={focus?:{node?:string;host:string}|null;snapshot:Snapshot;graph:GraphSnapshot|null;access:AccessSnapshot;stale:boolean;onChanged:()=>Promise<void>;onHost:(id:string)=>void;onAddHost:()=>void;onReport:()=>void;onSessions:()=>void;onDemo:(kind:DemoKind)=>void;parentBusy:boolean};
const labels:Record<StepState,string>={observed:"Observed",ready:"Ready",in_progress:"In progress",blocked:"Blocked",completed:"Reviewed",inconclusive:"Inconclusive",skipped:"Skipped",planned:"Planned",stale:"Re-review"};
const colors:Record<StepState,string>={observed:"#56b4a0",ready:"#edac71",in_progress:"#75a8ee",blocked:"#606975",completed:"#64c493",inconclusive:"#e1b45e",skipped:"#89939f",planned:"#b7a0e3",stale:"#f0a26e"};
function State({state}:{state:StepState}){return <span className="pipe-state" style={{color:colors[state]}}><i style={{background:colors[state]}}/>{labels[state]}</span>}
export function PipelineWorkspace({snapshot,graph,access,focus,stale,onChanged,onHost,onAddHost,onReport,onSessions,onDemo,parentBusy}:Props){
 const w=snapshot.workspace.id;
 const [canvasMode,setCanvasMode]=useState<"facts"|"progress">("facts");
 const [fact,setFact]=useState<FactSelection|null>(null),[intake,setIntake]=useState(false);
 const [inspectTask,setInspectTask]=useState(false);
 const [showAll,setShowAll]=useState(false),[advanced,setAdvanced]=useState(false);
 const closeInspector=()=>{setFact(null);setInspectTask(false);setSelection("");resetQueue();};
 const selectTask=(id:string)=>{setInspectTask(true);setSelection(id);};
 const [queueMode,setQueueMode]=useState<QueueKind>("all");
 const [queueView,setQueueView]=useState<QueueView>("next"),[queueQuery,setQueueQuery]=useState("");
 const resetQueue=()=>{setShowAll(false);setQueueMode("all");setQueueView("next");setQueueQuery("");};
 const [filter,setFilter]=useState("");const [selection,setSelection]=useState("");const [error,setError]=useState("");const [busy,setBusy]=useState(false);const [notice,setNotice]=useState("");const [evidence,setEvidence]=useState<Evidence[]>([]);const [evidenceError,setEvidenceError]=useState("");const lock=useRef(false);
 useEffect(()=>{if(fact?.entityId&&graph&&!graph.entities.some(e=>e.id===fact.entityId&&!e.archived))setFact(null);},[fact,graph]);
 // Search opens the primary discoveries canvas, rather than the legacy graph.
 useEffect(()=>{
   if(!focus?.node)return;
   const id=focus.node;
   const h=snapshot.hosts.find(h=>`h:${h.id}`===id);
   const s=snapshot.services.find(s=>`s:${s.host_id}:${s.transport}:${s.port}`===id);
   const e=graph?.entities.find(e=>`e:${e.id}`===id&&!e.archived);
   const next:FactSelection|null=h?{id,hostId:h.id}:s?{id,hostId:s.host_id,endpoint:`${s.transport}:${s.port}`}:e?{id,hostId:e.data.host_id,endpoint:e.data.endpoint,entityId:e.id}:null;
   if(!next){setError("Search result is no longer present in the current discoveries.");return;}
   setCanvasMode("facts");setFilter(next.hostId??"");setFact(next);setInspectTask(false);setSelection("");setError("");resetQueue();
 },[focus]);
 const [packReload,setPackReload]=useState(0);
 const [reviewState,setReviewState]=useState<{snapshot:Snapshot;graph:GraphSnapshot;generation:number;data:NativeReview}|null>(null);
 const [reviewError,setReviewError]=useState("");

 useEffect(()=>{let cancelled=false;setReviewError("");if(graph)void nativeReview(snapshot,graph).then(data=>{if(!cancelled)setReviewState({snapshot,graph,generation:packReload,data});}).catch(e=>{if(!cancelled)setReviewError(runtimeError(e));});return ()=>{cancelled=true;};},[snapshot,graph,packReload]);
 const review=reviewState&&reviewState.snapshot===snapshot&&reviewState.graph===graph&&reviewState.generation===packReload?reviewState.data:null;
 const [workflow,setWorkflow]=useState<{snapshot:Snapshot;graph:GraphSnapshot;review:NativeReview;access:AccessSnapshot;steps:Step[]}|null>(null);
 const [workflowError,setWorkflowError]=useState("");
 useEffect(()=>{let cancelled=false;setWorkflowError("");if(graph&&review)void buildPipeline(snapshot,graph,review,access).then(steps=>{if(!cancelled)setWorkflow({snapshot,graph,review,access,steps});}).catch(e=>{if(!cancelled)setWorkflowError(runtimeError(e));});return()=>{cancelled=true;};},[snapshot,graph,review,access]);
 const workflowReady=workflow!==null&&workflow.snapshot===snapshot&&workflow.graph===graph&&workflow.review===review&&workflow.access===access;
 const steps=useMemo(()=>workflowReady&&workflow?workflow.steps:[],[workflowReady,workflow]);
 const visible=useMemo(()=>steps.filter(s=>!filter||s.hostId===filter||s.hostId===null),[steps,filter]);
 const {rows:queue,counts:queueCounts,ranks:queueRanks}=useMemo(()=>reviewQueue(visible,snapshot.hosts,{hostId:fact?.hostId,endpoint:fact?.endpoint},queueView,queueMode,queueQuery,steps),[visible,snapshot.hosts,fact,queueView,queueMode,queueQuery,steps]);
 const selected=visible.find(s=>s.id===selection);
 const selectedRule=review?.rules.find(r=>r.rule.id===selected?.advice?.ruleId)?.rule;
 const selectedEndpoint=selected?.advice?.endpoint??(selected?.key.startsWith("service:")?selected.key.slice("service:".length):undefined);
 const metadataFormat=selectedRule?.metadataIncomplete??selectedRule?.metadataMissing??selectedRule?.metadataEvidence;
 const inspectorOpen=!!fact||inspectTask;
 const reviewable=steps.filter(s=>!s.automatic);
 const reviewed=reviewable.filter(s=>terminal(s.state)).length;
 const refreshEvidence=async()=>{try{setEvidence(await invoke<Evidence[]>("evidence_list",{workspaceId:w}));setEvidenceError("");}catch(e){setEvidenceError(runtimeError(e));}};
 useEffect(()=>{void refreshEvidence();},[w,graph]);
 const run=async(fn:()=>Promise<void>)=>{if(lock.current||parentBusy||stale)return;lock.current=true;setBusy(true);setError("");setNotice("");try{await fn();await onChanged();await refreshEvidence();}catch(e){setError(runtimeError(e));await onChanged().catch(()=>{});}finally{lock.current=false;setBusy(false);}};
 const checkReview=async(s:Step)=>{
   if(s.state==="blocked"||s.automatic)throw new Error("Step is not actionable");
   const {inventory:current,graph:g,access:currentAccess}=await loadAssessment(w),currentReview=await nativeReview(current,g),fresh=(await buildPipeline(current,g,currentReview,currentAccess)).find(x=>x.id===s.id);
   const sameTask=(a:Step["task"],b:Step["task"])=>a?.id===b?.id&&a?.status===b?.status&&a?.result===b?.result&&a?.notes===b?.notes;
   if(!fresh||fresh.marker!==s.marker||fresh.state!==s.state||fresh.automatic||!sameTask(fresh.task,s.task)||!sameTask(fresh.previousTask,s.previousTask))throw new Error("Context or outcome changed. Refresh and review before saving.");
   return {fresh,expectedEvent:current.events[0]?.id??0};
 };
 const writeReview=(fresh:Step,expectedEvent:number,status:string,result:string)=>invoke<number>("save_review_checked",{workspaceId:w,expectedEvent,id:fresh.task?.id??null,input:{host_id:fresh.hostId,title:fresh.title.slice(0,200),notes:planNotes(fresh)},status,result});
 const getTask=async(s:Step)=>{
   const {fresh,expectedEvent}=await checkReview(s);
   if(fresh.task)return fresh.task;
   const id=await writeReview(fresh,expectedEvent,"planned","");
   return {id};
 };
 const attachReviewedReport=async(s:Step,attachment:ReviewedReportAttachment)=>{
   if(lock.current||parentBusy||stale)throw new Error("Assessment is busy or stale. Refresh before attaching evidence.");
   lock.current=true;setBusy(true);setError("");setNotice("");
   try{
     const t=await getTask(s);
     await invoke("evidence_attach",{workspaceId:w,input:{host_id:s.hostId,investigation_id:t.id,...attachment}});
     setNotice("Reviewed report summary linked to the investigation.");
     await onChanged().catch(e=>setError(`Evidence saved; refresh failed: ${runtimeError(e)}`));
     await refreshEvidence();
   }catch(e){await onChanged().catch(()=>{});throw e;}finally{lock.current=false;setBusy(false);}
 };
 const save=(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();if(!selected)return;const f=new FormData(e.currentTarget),status=String(f.get("status")),result=String(f.get("result")??"").trim();if(["completed","inconclusive","skipped"].includes(status)&&!result){setError("Record an outcome or explicit reason before closing the step.");return;}const s=selected;void run(async()=>{const {fresh,expectedEvent}=await checkReview(s);await writeReview(fresh,expectedEvent,status,result);setNotice("Outcome saved. Pipeline recalculated from the recorded facts.");});};
 const attach=(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();if(!selected)return;const f=new FormData(e.currentTarget),file=f.get("file"),s=selected;if(!(file instanceof File)||!file.size||file.size>4*1024*1024){setError("Select a nonempty file up to 4 MiB.");return;}void run(async()=>{const t=await getTask(s);await invoke("evidence_attach",{workspaceId:w,input:{host_id:s.hostId,investigation_id:t.id,name:file.name,note:String(f.get("note")??""),content:Array.from(new Uint8Array(await file.arrayBuffer()))}});setNotice("Evidence linked to the investigation.");});};
 const recordEntity=(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();if(!selected?.hostId)return;const f=new FormData(e.currentTarget),host=selected.hostId,scope=String(f.get("scope")??""),s=selected;void run(async()=>{if(scope!=="host"&&(!selectedEndpoint||scope!==selectedEndpoint||!snapshot.services.some(item=>item.host_id===host&&`${item.transport}:${item.port}`===scope)))throw new Error("Choose the verified scope of this observation");await graphApi.entity(w,{host_id:host,...(scope==="host"?{}:{endpoint:scope}),kind:String(f.get("kind")),label:String(f.get("label")).trim(),notes:(String(f.get("notes")??"").trim()+"\nRecorded from pipeline step: "+s.title).trim(),confidence:String(f.get("confidence")),provenance:String(f.get("source")).trim()});setNotice(`Structured observation recorded (${scope==="host"?"host-wide":scope}). Applicable branches have been recalculated; no access is inferred.`);});};
 const recordObservation=(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();if(!selected?.hostId)return;const f=new FormData(e.currentTarget),host=selected.hostId;void run(async()=>{await api.observe(w,host,String(f.get("observation")).trim());setNotice("Observation recorded in the machine history.");});};
 const flow=useMemo(()=>{
   if(canvasMode!=="progress")return {nodes:[],edges:[]};
   const byId=new Map(steps.map(s=>[s.id,s]));
   const rows=new Map<number,number>();const nodes:Node[]=visible.map(s=>{const row=rows.get(s.lane)??0;rows.set(s.lane,row+1);const host=snapshot.hosts.find(h=>h.id===s.hostId);return {id:s.id,position:{x:s.lane*270,y:row*122},data:{label:<div className="pipe-node-content"><small>{host?.label||host?.address||"ASSESSMENT"}</small><strong>{s.title}</strong><State state={s.state}/></div>},sourcePosition:Position.Right,targetPosition:Position.Left,draggable:false,selected:s.id===selected?.id,style:{width:230,minHeight:100,background:"#1c2028",color:"#e8ebf1",border:`1px solid ${s.id===selected?.id?"#87b7fc":colors[s.state]}`,borderRadius:9,padding:12,opacity:s.state==="blocked"?.64:1}};});
   const ids=new Set(nodes.map(n=>n.id));const edges:Edge[]=visible.flatMap(s=>(s.contextParent&&ids.has(s.contextParent)?[s.contextParent]:s.requirements).filter(id=>ids.has(id)).map(id=>({id:`${id}->${s.id}`,source:id,target:s.id,type:"smoothstep",markerEnd:{type:MarkerType.ArrowClosed,color:terminal(byId.get(id)!.state)?"#65ad9a":"#555e6d"},style:{stroke:terminal(byId.get(id)!.state)?"#65ad9a":"#555e6d",strokeDasharray:s.contextParent?"2 4":s.state==="blocked"?"5 4":undefined}})));
   return {nodes,edges};
 },[visible,steps,selected?.id,snapshot.hosts,canvasMode]);
 const disabled=busy||parentBusy||stale;
 return <div className="pipeline-workbench">
 <div className="pipe-top"><div><h1>{snapshot.workspace.name}</h1><p>{snapshot.hosts.length} machines · {snapshot.services.length} services{review?` · ${reviewed}/${reviewable.length} reviews closed`:""}</p></div><div className="pipe-actions"><button onClick={()=>setIntake(v=>!v)} disabled={disabled} aria-expanded={intake}>{intake?"Close import":"Import scan"}</button>{snapshot.hosts.length>0&&<button className="primary" onClick={onAddHost} disabled={disabled}>+ Machine</button>}<button className="quiet-action" onClick={()=>setAdvanced(v=>!v)} aria-expanded={advanced} title="Examples and knowledge packs">More</button></div></div>
 {workflowError&&<div className="error" role="alert">Native workflow unavailable: {workflowError} <button disabled={disabled} onClick={()=>setPackReload(v=>v+1)}>Retry</button></div>}{reviewError&&<div className="error" role="alert">Native review unavailable: {reviewError} <button disabled={disabled} onClick={()=>setPackReload(v=>v+1)}>Retry</button></div>}{error&&<div className="error" role="alert">{error}</div>}{notice&&<div className="notice" role="status">{notice}</div>}
 {intake&&<ScanIntake snapshot={snapshot} disabled={disabled} onImported={onChanged} onRegister={onAddHost}/> }
 {advanced&&<section className="pipe-advanced">{review&&<CoverageReview snapshot={snapshot} review={review} hostId={filter||undefined}/>}<details className="pipe-detail"><summary>Native knowledge registry {review?`· ${review.rules.length} rules`:""}</summary><p className="subtle">Local review packs: {review?.directory??"Loading registry"}. Install, enable or disable documentation packs here. Existing investigation records are retained.</p><ReviewPackImport disabled={disabled} onInstalled={()=>setPackReload(v=>v+1)}/><button disabled={disabled} onClick={()=>setPackReload(v=>v+1)}>Reload knowledge packs</button>{review?.warnings.map((warning,i)=><p key={i} className="pipe-warning">{warning}</p>)}</details><details className="pipe-detail"><summary>Example assessments</summary><div className="pipe-demo-grid">{demoChoices.map(d=><button key={d.id} disabled={disabled} onClick={()=>onDemo(d.id)}><strong>{d.title}</strong><span>{d.description}</span></button>)}</div></details></section>}
 {!snapshot.hosts.length?<section className="pipe-start calm-start"><h2>Add your first machine.</h2><p>Register an IP address, then import a scan or add services manually.</p><button className="primary" disabled={disabled} onClick={onAddHost}>Add machine</button></section>:!graph?<p>Loading recorded discoveries…</p>:<>
 <div className="pipe-toolbar"><div className="canvas-switch" aria-label="Canvas view"><button className={canvasMode==="facts"?"active":""} onClick={()=>{setCanvasMode("facts");closeInspector();}}>Discoveries</button><button className={canvasMode==="progress"?"active":""} onClick={()=>{closeInspector();setCanvasMode("progress");}}>Progress</button></div><select aria-label="Filter by machine" value={filter} onChange={e=>{setFilter(e.target.value);closeInspector();resetQueue();}}><option value="">All machines</option>{snapshot.hosts.map(h=><option key={h.id} value={h.id}>{h.label||h.address}</option>)}</select>{fact&&<button className="quiet-action" onClick={closeInspector}>Clear selection</button>}</div>
 <div className={`pipe-layout ${inspectorOpen?"has-inspector":""}`}><section className="pipe-map">{canvasMode==="facts"&&graph?<FactCanvas key={filter||"all"} snapshot={snapshot} graph={graph} access={access} disabled={disabled} filter={filter} selected={fact?.id??""} onSelect={v=>{setFact(v);setSelection("");setInspectTask(false);resetQueue();}} onClear={closeInspector} onChanged={onChanged}/>:<><div className="pipe-lanes">{lanes.map((l,i)=><div key={l}><small>0{i+1}</small><strong>{l}</strong><span>{visible.filter(s=>s.lane===i&&terminal(s.state)).length}/{visible.filter(s=>s.lane===i).length}</span></div>)}</div><div className="pipe-flow"><ReactFlow key={filter||"all"} onlyRenderVisibleElements nodes={flow.nodes} edges={flow.edges} nodesDraggable={false} nodesConnectable={false} elementsSelectable={true} onNodeClick={(_,n)=>selectTask(n.id)} onPaneClick={closeInspector} fitView minZoom={0.12} maxZoom={1.6} colorMode="dark" deleteKeyCode={null}><Background gap={20}/><Controls showInteractive={false}/>{flow.nodes.length>12&&<MiniMap pannable zoomable nodeColor={n=>colors[steps.find(s=>s.id===n.id)?.state??"blocked"]}/>}</ReactFlow></div></>}<div className="pipe-queue"><div className="queue-heading"><div><h3>{queueView==="next"?"Next steps":queueView==="blocked"?"Waiting for review":"Reviewed steps"} <small>{queue.length}</small></h3><span className="subtle">{fact?"Selected discovery":"Current assessment"}</span></div><div className="queue-actions">{showAll&&<select aria-label="Filter recommendations" value={queueMode} onChange={e=>setQueueMode(e.target.value as typeof queueMode)}><option value="all">All available</option><option value="context">Context recommendations</option><option value="missing">Missing information</option><option value="documentation">Documentation reviews</option></select>}{(queue.length>3||queueCounts.blocked>0||queueCounts.history>0||showAll)&&<button className="quiet-action" aria-expanded={showAll} onClick={()=>{setShowAll(v=>!v);if(showAll)resetQueue();}}>{showAll?"Show less":"Show all"}</button>}</div></div>{showAll&&<div className="review-queue-controls"><div className="review-queue-tabs" aria-label="Review status">{(["next","blocked","history"] as const).map(v=><button type="button" key={v} aria-pressed={queueView===v} onClick={()=>setQueueView(v)}>{v==="next"?"Available":v==="blocked"?"Blocked":"Reviewed"} · {queueCounts[v]}</button>)}</div><input aria-label="Search reviews" placeholder="Search reviews…" value={queueQuery} onChange={e=>setQueueQuery(e.target.value)}/></div>}{!workflowReady?<p className="subtle" role="status">{reviewError||workflowError?"Recommendations unavailable. Check the error above.":"Updating next steps…"}</p>:queue.length?(showAll?queue:queue.slice(0,3)).map(s=><button key={s.id} className={inspectTask&&selected?.id===s.id?"active":""} onClick={()=>selectTask(s.id)}><State state={s.state}/><strong>{s.title}<span className="advice-priority">{snapshot.hosts.find(h=>h.id===s.hostId)?.label||snapshot.hosts.find(h=>h.id===s.hostId)?.address||"Assessment"}</span></strong><span aria-hidden="true">›</span></button>):<p className="subtle">No matching review. Change the filters or select another machine.</p>}</div></section>
 {inspectorOpen&&<aside className="pipe-inspector"><div className="inspector-bar"><span>Details</span><button className="quiet-action" onClick={closeInspector} aria-label="Close inspector">Close</button></div>{fact&&inspectTask&&<button className="quiet-action" onClick={()=>setInspectTask(false)}>Back to discovery</button>}{fact&&!inspectTask&&graph?<FactInspector key={fact.id} fact={fact} snapshot={snapshot} graph={graph} access={access} review={review} disabled={disabled} onSave={fn=>void run(async()=>{await fn();setNotice("Fact saved. Recommendations recalculated.");})} onSessions={onSessions}/>:selected&&<><div className="pipe-inspector-head"><small>STEP / {lanes[selected.lane]}</small><State state={selected.state}/></div><h2>{selected.title}</h2><p>{selected.description}</p>{selected.hostId&&<button disabled={disabled} onClick={()=>onHost(selected.hostId!)}>Open machine inventory</button>}{selected.key.startsWith("session:")&&<button disabled={disabled} onClick={onSessions}>Open access contexts</button>}{selected.key==="report"&&<button disabled={disabled} onClick={onReport}>Open Report Studio</button>}
 <details className="pipe-detail" open><summary>Why this step?</summary>{selected.facts.length?<ul>{selected.facts.map((f,i)=><li key={i}>{f}</li>)}</ul>:<p className="subtle">No endpoint observations yet.</p>}
 <p className="subtle">{queueRanks.get(selected.id)?.reason}. Workflow ordering only, not a risk score.</p><h3>Prerequisites</h3>{selected.requirements.length?selected.requirements.map(id=>{const p=steps.find(s=>s.id===id);return <button className="pipe-prereq" key={id} onClick={()=>{if(!visible.some(x=>x.id===id))setFilter("");setFact(null);selectTask(id);}}><State state={p?.state??"blocked"}/><span>{p?.title??id}</span></button>}):<p className="subtle">None</p>}</details>
 {selected.waiting.length>0&&<p className="pipe-warning">Complete or explicitly skip the prerequisite reviews before recording an outcome for this step.</p>}{selected.state==="stale"&&<p className="pipe-warning">Upstream facts changed. Previous outcomes are retained in the journal; a new review is needed.</p>}
 {selected.previousTask&&<details className="pipe-detail"><summary>Previous review · {selected.previousTask.status}</summary><p className="subtle">Historical outcome, not valid for the current context. Review again before relying on it.</p><p className="review-previous">{selected.previousTask.result||"No recorded outcome."}</p><small>Investigation #{selected.previousTask.id}</small></details>}{selected.advice?<AdviceInspector key={selected.id+selected.marker} advice={selected.advice} workspaceId={w} demo={snapshot.workspace.name.startsWith("DEMO · ")} readOnly={disabled||selected.state==="blocked"} onAttach={attachment=>attachReviewedReport(selected,attachment)}/>:<><h3>Review guide</h3><ol>{selected.guide.map(g=><li key={g}>{g}</li>)}</ol><p className="subtle">Reference: {selected.reference}</p></>}
 {!selected.automatic&&selected.state!=="blocked"&&<><form key={`${selected.id}:${selected.marker}:${selected.task?.status}:${selected.task?.result}`} onSubmit={save} className="pipe-form"><h3>Record outcome</h3><label>Status<select name="status" defaultValue={selected.task?.status??"in_progress"}><option value="planned">Planned</option><option value="in_progress">In progress</option><option value="completed">Reviewed</option><option value="inconclusive">Inconclusive</option><option value="skipped">Skipped with reason</option></select></label><label>Result / justification<textarea name="result" rows={4} maxLength={32768} defaultValue={selected.task?.result??""} placeholder="What was checked, observed, or left unresolved?"/></label><button className="primary" disabled={disabled}>Save and recompute pipeline</button></form><details className="pipe-detail"><summary>Evidence {selected.task?evidence.filter(x=>x.investigation_id===selected.task?.id).length:0}</summary>{evidenceError&&<p role="alert">{evidenceError}</p>}{selected.task&&evidence.filter(x=>x.investigation_id===selected.task?.id).map(x=><div className="pipe-evidence" key={x.id}><strong>{x.name}</strong><small>{x.sha256}</small></div>)}<form onSubmit={attach} key={selected.id} className="pipe-form"><input aria-label="Evidence file" type="file" name="file" required/><label>Provenance<input name="note" required maxLength={8192}/></label><button disabled={disabled}>Attach evidence</button></form></details><details className="pipe-detail"><summary>Review an imported security report</summary><OfflineReports key={`${selected.id}:${selected.marker}`} workspaceId={w} onChanged={onChanged} disabled={disabled} scopeLabel={selected.title} onAttach={attachment=>attachReviewedReport(selected,attachment)}/></details></>}
 {metadataFormat&&selected.hostId&&selected.advice?.endpoint&&selected.state!=="blocked"&&<FactIntake key={`task-intake:${selected.id}:${selected.marker}`} workspaceId={w} hostId={selected.hostId} endpoint={selected.advice.endpoint} dnsCollector={dnsCollector(snapshot,graph,selected.hostId,selected.advice.endpoint)} httpCollector={httpCollector(snapshot,selected.hostId,selected.advice.endpoint)} revision={snapshot.events[0]?.id??0} disabled={disabled} initialFormat={metadataFormat} onSave={fn=>void run(async()=>{await fn();setNotice("Fact saved. Recommendations recalculated.");})}/>}
 {selected.hostId&&<><details className="pipe-detail"><summary>Capture new observation</summary><form key={selected.id} onSubmit={recordObservation} className="pipe-form"><textarea aria-label="New observation" name="observation" required rows={3} maxLength={32768}/><button disabled={disabled}>Record observation</button></form></details><details className="pipe-detail"><summary>Capture structured discovery</summary><form key={selected.id} onSubmit={recordEntity} className="pipe-form"><label>Evidence scope<select name="scope" required defaultValue=""><option value="" disabled>Choose verified scope</option><option value="host">Machine-wide / endpoint unspecified</option>{selectedEndpoint&&<option value={selectedEndpoint}>Exact recorded endpoint: {selectedEndpoint}</option>}</select></label><p className="subtle">Choose an exact endpoint only when the source explicitly identifies it. A machine-wide observation cannot satisfy an endpoint-only predicate.</p><label>Type<select name="kind">{entityKinds.filter(k=>k!=="session").map(k=><option key={k} value={k}>{k}</option>)}</select></label><label>Observed name<input name="label" required maxLength={200}/></label><label>Confidence<select name="confidence" defaultValue="observed"><option value="observed">Observed</option><option value="hypothesis">Hypothesis</option><option value="confirmed">Confirmed by evidence</option></select></label><label>Details / limitations<textarea name="notes" maxLength={2048}/></label><label>Source and scope<textarea name="source" required maxLength={2048}/></label><button disabled={disabled}>Record discovery</button></form></details></>}
 </>}{inspectTask&&!selected&&<p className="subtle">{workflowReady?"This step is no longer available. Choose an updated recommendation.":"Updating the context…"}</p>}</aside>}</div></>}
 <p className="pipe-footnote">Progress reflects recorded reviews (including explicit skips), not compromise or exhaustive coverage.</p>
 </div>;
}
