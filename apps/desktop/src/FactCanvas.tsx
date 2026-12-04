import {useMemo,useEffect,useState} from "react";
import {ReactFlow,Background,Controls,MiniMap,Position,useNodesState} from "@xyflow/react";
import type {Node,Edge} from "@xyflow/react";
import type {Snapshot} from "./workbench";
import type {GraphSnapshot} from "./graph-api";
import {graphApi} from "./graph-api";
import {runtimeError} from "./runtime";
import type {AccessSnapshot} from "./assessment";
export type FactSelection={id:string;hostId:string|null;endpoint?:string;entityId?:string};
export function factProjection(snapshot:Snapshot,g:GraphSnapshot,filter:string,access?:AccessSnapshot){
 const positions=new Map(g.positions.map(p=>[p.node_id,{x:p.x,y:p.y}]));
 const nodes:Node[]=[],edges:Edge[]=[];const selections=new Map<string,FactSelection>();
 const add=(id:string,title:string,detail:string,kind:string,x:number,y:number,selection:FactSelection,hypothesis=false)=>{selections.set(id,selection);nodes.push({id,position:positions.get(id)??{x,y},data:{label:<div className={`fact-node ${hypothesis?"fact-hypothesis":""}`}><small style={{color:kind==="MACHINE"?"#a1c6fc":kind==="SERVICE"?"#b5b8c5":hypothesis?"#e2be86":"#91c7b5"}}>{kind}</small><strong>{title}</strong><span>{detail}</span></div>},sourcePosition:Position.Right,targetPosition:Position.Left,style:{width:205,minHeight:78,textAlign:"left",borderRadius:8,padding:10,background:"#22252b",color:"#edf0f5",border:`1px solid ${hypothesis?"#a17e4f":"#454c57"}`,opacity:hypothesis?.7:1}});};
 const edge=(id:string,source:string,target:string,label:string,dashed=false)=>edges.push({id,source,target,label:label==="exposes"||label==="associated"?undefined:label,type:"smoothstep",style:{stroke:dashed?"#bd9b70":"#7c8c9f",strokeDasharray:dashed?"5 4":undefined},labelStyle:{fill:"#c3ccd9",fontSize:10},labelBgStyle:{fill:"#171b22"}});
 const sessions=new Map(access?.sessions.map(s=>[s.id,s])??[]);
 const byHost=<T,>(items:T[],key:(v:T)=>string|null)=>{const index=new Map<string|null,T[]>();for(const item of items){const k=key(item);const group=index.get(k)??[];group.push(item);index.set(k,group);}return index;};
 const hostServices=byHost(snapshot.services,s=>s.host_id),hostEntities=byHost(g.entities.filter(e=>!e.archived),e=>e.data.host_id);
 let row=0;
 for(const h of snapshot.hosts.filter(h=>!filter||h.id===filter)){
   const services=hostServices.get(h.id)??[],entities=hostEntities.get(h.id)??[];
   const id=`h:${h.id}`;add(id,h.label||h.address,`${h.address} · ${h.os||"OS unknown"}`,"MACHINE",0,row*118,{id,hostId:h.id});
   services.forEach((s,i)=>{const endpoint=`${s.transport}:${s.port}`,sid=`s:${h.id}:${endpoint}`;add(sid,s.name||"Unknown",`${s.port}/${s.transport} · ${s.state}`,"SERVICE",260,(row+i)*118,{id:sid,hostId:h.id,endpoint});edge(`service:${sid}`,id,sid,"exposes");});
   entities.forEach((e,i)=>{const eid=`e:${e.id}`;add(eid,e.data.label,e.data.kind==="session"?(sessions.get(e.id)?.closed_at?"Closed record":sessions.has(e.id)?"Open record":"Unregistered record"):e.data.confidence,e.data.kind.toUpperCase(),520,(row+i)*118,{id:eid,hostId:h.id,endpoint:e.data.endpoint,entityId:e.id},e.data.confidence==="hypothesis");const parent=e.data.endpoint&&selections.has(`s:${h.id}:${e.data.endpoint}`)?`s:${h.id}:${e.data.endpoint}`:id;edge(`entity:${eid}`,parent,eid,"associated",e.data.confidence==="hypothesis");});
   row+=Math.max(services.length,entities.length,1)+1;
 }
 if(!filter)g.entities.filter(e=>!e.archived&&!e.data.host_id).forEach((e,i)=>{const id=`e:${e.id}`;add(id,e.data.label,e.data.confidence,e.data.kind.toUpperCase(),520,(row+i)*118,{id,hostId:null,entityId:e.id},e.data.confidence==="hypothesis");});
 for(const r of g.relations){const a=`e:${r.data.source_id}`,b=`e:${r.data.target_id}`;if(selections.has(a)&&selections.has(b))edge(`relation:${r.id}`,a,b,r.data.kind.replace(/_/g," "),true);}
 return {nodes,edges,selections};
}
export function FactCanvas({snapshot,graph,access,disabled,filter,selected,onSelect,onClear,onChanged}:{snapshot:Snapshot;graph:GraphSnapshot;access:AccessSnapshot;disabled:boolean;filter:string;selected:string;onSelect:(selection:FactSelection)=>void;onClear:()=>void;onChanged:()=>Promise<void>}){
 const projection=useMemo(()=>factProjection(snapshot,graph,filter,access),[snapshot,graph,filter,access]);
 const [nodes,setNodes,onNodesChange]=useNodesState<Node>(projection.nodes);const [error,setError]=useState("");
 useEffect(()=>{setNodes(projection.nodes.map(n=>({...n,selected:n.id===selected})));},[projection,selected,setNodes]);
 return <div className="pipe-flow fact-flow">{error&&<div className="error fact-error">{error}</div>}<ReactFlow nodes={nodes} edges={projection.edges} onNodesChange={onNodesChange} onNodeClick={(_,node)=>{const fact=projection.selections.get(node.id);if(fact)onSelect(fact);}} onPaneClick={onClear} nodesDraggable={!disabled} onNodeDragStop={(_,node)=>{if(disabled)return;setError("");void graphApi.position(snapshot.workspace.id,{node_id:node.id,x:node.position.x,y:node.position.y}).then(onChanged).catch(e=>setError(runtimeError(e)));}} nodesConnectable={false} deleteKeyCode={null} fitView minZoom={.12} maxZoom={1.6} onlyRenderVisibleElements colorMode="dark"><Background gap={20}/><Controls showInteractive={false}/>{nodes.length>12&&<MiniMap pannable zoomable/>}</ReactFlow></div>;
}
