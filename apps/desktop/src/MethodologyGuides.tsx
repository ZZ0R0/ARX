import {indexLearningDocuments,searchLearningDocuments} from "./learning-search";
import {useMemo,useState} from "react";
import {CourseDocument} from "./CourseDocument";
type GuideMeta={id:string;title:string;category:string;summary:string};
const manifests=import.meta.glob("../../../knowledge/guides/index.json",{eager:true,import:"default"}) as Record<string,{schema_version:number;guides:GuideMeta[]}>;
const manifest=manifests["../../../knowledge/guides/index.json"];
const files=import.meta.glob("../../../knowledge/guides/*.md",{eager:true,query:"?raw",import:"default"}) as Record<string,string>;
const guides=manifest.guides.map(g=>({...g,source:files[`../../../knowledge/guides/${g.id}.md`]??""}));
export function MethodologyGuides(){
 const [query,setQuery]=useState(""),[selected,setSelected]=useState("");
 const index=useMemo(()=>indexLearningDocuments(guides.map(g=>({id:g.id,title:g.title,labels:[g.category,g.summary],body:g.source}))),[]);
 const hits=useMemo(()=>searchLearningDocuments(index,query),[index,query]);
 const byId=new Map(guides.map(g=>[g.id,g]));
 const visible=query.trim()?hits.flatMap(h=>{const g=byId.get(h.id);return g?[g]:[];}):guides;
 const current=visible.find(g=>g.id===selected)??visible[0];
 return <div className="course-library"><div className="library-heading"><div><h2>Assessment methodology</h2><p className="subtle">Independent learning guides. No live tools or current mission required.</p></div></div><div className="library-filters"><input aria-label="Search methodology guides" placeholder="Search methodology" value={query} onChange={e=>setQuery(e.target.value)} maxLength={200}/></div><div className="library-split"><aside className="library-index"><p className="subtle">{visible.length} of {guides.length} guides</p>{visible.map(g=><button type="button" className={`library-topic ${current?.id===g.id?"selected":""}`} aria-pressed={current?.id===g.id} key={g.id} onClick={()=>setSelected(g.id)}><strong>{g.title}</strong><small>{g.category}</small></button>)}</aside><article className="library-reading">{current?<><p className="subtle">{current.category}</p><p>{current.summary}</p>{current.source?<CourseDocument key={current.id} source={current.source}/>:<p role="alert">Guide document missing.</p>}</>:<p>No guide matches the search.</p>}</article></div></div>;
}
