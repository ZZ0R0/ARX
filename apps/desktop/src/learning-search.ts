/** Deterministic local document search; no mission data or network requests. */
export type SearchDocument = {id:string;title:string;labels:string[];body:string};
export type SearchHit = {id:string;score:number;excerpt:string};
const normalize=(text:string)=>text.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase();
export function indexLearningDocuments(documents:readonly SearchDocument[]){
 return documents.map(d=>({id:d.id,title:normalize(d.title),labels:normalize(d.labels.join(' ')),body:normalize(d.body),original:d.body}));
}
export function searchLearningDocuments(index:ReturnType<typeof indexLearningDocuments>,query:string):SearchHit[]{
 const terms=[...new Set(normalize(query).trim().split(/\s+/).filter(Boolean))].slice(0,20);
 return index.flatMap(d=>{
  const scores=terms.map(t=>d.title.includes(t)?12:d.labels.includes(t)?6:d.body.includes(t)?1:0);
  if(scores.some(s=>s===0))return [];
  const lines=d.original.split(/\r?\n/);const excerpt=terms.length?(lines.find(l=>terms.some(t=>normalize(l).includes(t)))??'').trim().slice(0,240):'';
  return [{id:d.id,score:scores.reduce<number>((a,b)=>a+b,0),excerpt}];
 }).sort((a,b)=>b.score-a.score||(a.id<b.id?-1:a.id>b.id?1:0));
}
