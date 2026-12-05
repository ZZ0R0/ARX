/** Structural review of owner-supplied SBOM relationships, not a runtime or security graph. */
export const MAX_DEPENDENCY_BYTES=8*1024*1024;
const MAX_COMPONENTS=10000,MAX_EDGES=50000;
type Edge={from:string;to:string};
export type DependencyIssue={kind:'duplicate-id'|'missing-reference'|'ambiguous-reference'|'duplicate-edge'|'duplicate-declaration'|'cycle';reference:string};
export type DependencyReview={format:'cyclonedx'|'spdx';version:string;components:number;withoutId:number;uniqueIds:number;declaredEdges:number;resolvedEdges:number;ignoredRelationships:number;explicitEmpty:number|null;withoutDeclaration:number|null;cyclicComponents:number;issues:DependencyIssue[]};
const obj=(x:unknown):Record<string,unknown>=>{if(!x||typeof x!=='object'||Array.isArray(x))throw new Error('Expected SBOM object');return x as Record<string,unknown>;};
function arr(x:unknown,max:number):unknown[]{if(x===undefined)return [];if(!Array.isArray(x)||x.length>max)throw new Error('Invalid or oversized SBOM array');return x;}
function identifier(x:unknown):string{if(typeof x!=='string'||!x.trim()||x.length>512||/[\x00-\x1f\x7f]/.test(x))throw new Error('Invalid SBOM reference');return x;}
function cmp(a:string,b:string){return a<b?-1:a>b?1:0;}
export function inspectDependencies(raw:string):DependencyReview{
 if(new TextEncoder().encode(raw).length>MAX_DEPENDENCY_BYTES)throw new Error('SBOM exceeds 8 MiB');
 const root=obj(JSON.parse(raw)),ids=new Map<string,number>(),declarations=new Map<string,number>(),edges:Edge[]=[];
 let components=0,withoutId=0,ignoredRelationships=0;let format:DependencyReview['format'],version:string;
 const addComponent=(id:unknown,optional:boolean)=>{if(++components>MAX_COMPONENTS)throw new Error('More than 10,000 component declarations');if(id===undefined&&optional){withoutId++;return;}const ref=identifier(id);ids.set(ref,(ids.get(ref)??0)+1);};
 const addEdge=(from:string,to:string)=>{if(edges.length>=MAX_EDGES)throw new Error('More than 50,000 dependency declarations');edges.push({from,to});};
 if(root.bomFormat==='CycloneDX'&&typeof root.specVersion==='string'&&['1.4','1.5','1.6','1.7'].includes(root.specVersion)){
  format='cyclonedx';version=root.specVersion;
  const visit=(x:unknown,depth:number)=>{if(depth>16)throw new Error('Component nesting exceeds 16 levels');const c=obj(x);addComponent(c['bom-ref'],true);for(const child of arr(c.components,MAX_COMPONENTS))visit(child,depth+1);};
  if(root.metadata!==undefined){const meta=obj(root.metadata);if(meta.component!==undefined)visit(meta.component,0);}
  for(const c of arr(root.components,MAX_COMPONENTS))visit(c,0);
  for(const d of arr(root.dependencies,MAX_COMPONENTS)){const row=obj(d),from=identifier(row.ref);if(!Array.isArray(row.dependsOn))throw new Error('Dependency declaration requires an explicit dependsOn array in this review subset');const targets=arr(row.dependsOn,MAX_EDGES);declarations.set(from,(declarations.get(from)??0)+1);for(const to of targets)addEdge(from,identifier(to));}
 }else if(root.spdxVersion==='SPDX-2.2'||root.spdxVersion==='SPDX-2.3'){
  format='spdx';version=root.spdxVersion;
  for(const p of arr(root.packages,MAX_COMPONENTS))addComponent(obj(p).SPDXID,false);
  for(const r of arr(root.relationships,MAX_EDGES)){const row=obj(r);if(row.relationshipType==='DEPENDS_ON')addEdge(identifier(row.spdxElementId),identifier(row.relatedSpdxElement));else if(row.relationshipType==='DEPENDENCY_OF')addEdge(identifier(row.relatedSpdxElement),identifier(row.spdxElementId));else ignoredRelationships++;}
 }else throw new Error('Choose CycloneDX JSON 1.4–1.7 or SPDX JSON 2.2/2.3');
 const issues:DependencyIssue[]=[],addIssue=(kind:DependencyIssue['kind'],reference:string)=>issues.push({kind,reference});
 const unique=[...ids].filter(([,n])=>n===1).map(([id])=>id).sort(cmp),graph=new Map(unique.map(id=>[id,new Set<string>()])),reverse=new Map(unique.map(id=>[id,new Set<string>()]));
 for(const [id,n] of ids)if(n>1)addIssue('duplicate-id',id);
 const check=(id:string)=>{const count=ids.get(id)??0;if(!count)addIssue('missing-reference',id);else if(count>1)addIssue('ambiguous-reference',id);return count===1;};
 for(const [id,n] of declarations){if(n>1)addIssue('duplicate-declaration',id);check(id);}
 const seen=new Map<string,Set<string>>(),sourcesWithEdges=new Set<string>();let resolvedEdges=0;
 for(const {from,to} of edges){sourcesWithEdges.add(from);const prior=seen.get(from)??new Set<string>();if(prior.has(to)){addIssue('duplicate-edge',`${from} → ${to}`);continue;}prior.add(to);seen.set(from,prior);
  const validFrom=check(from),validTo=check(to);if(!validFrom||!validTo||(declarations.get(from)??0)>1)continue;
  graph.get(from)!.add(to);reverse.get(to)!.add(from);resolvedEdges++;
 }
 // Iterative Kosaraju: no recursion even for long dependency chains. Exact SCC membership.
 const visited=new Set<string>(),order:string[]=[];
 for(const rootId of unique){if(visited.has(rootId))continue;visited.add(rootId);const stack:{id:string;next:Iterator<string>}[]=[{id:rootId,next:graph.get(rootId)!.values()}];while(stack.length){const top=stack[stack.length-1],step=top.next.next();if(step.done){order.push(top.id);stack.pop();}else if(!visited.has(step.value)){visited.add(step.value);stack.push({id:step.value,next:graph.get(step.value)!.values()});}}}
 visited.clear();let cyclicComponents=0;
 for(let i=order.length-1;i>=0;i--){const id=order[i];if(visited.has(id))continue;const group:string[]=[],stack=[id];visited.add(id);while(stack.length){const current=stack.pop()!;group.push(current);for(const parent of reverse.get(current)!)if(!visited.has(parent)){visited.add(parent);stack.push(parent);}}if(group.length>1||graph.get(id)!.has(id)){cyclicComponents+=group.length;for(const member of group)addIssue('cycle',member);}}
 const explicitEmpty=format==='cyclonedx'?unique.filter(id=>declarations.get(id)===1&&!sourcesWithEdges.has(id)).length:null;
 const withoutDeclaration=format==='cyclonedx'?unique.filter(id=>!declarations.has(id)).length:null;
 issues.sort((a,b)=>cmp(a.kind,b.kind)||cmp(a.reference,b.reference));
 // Repeated missing references are shown once; edge counts still describe all source declarations.
 const dedup=issues.filter((x,i)=>i===0||x.kind!==issues[i-1].kind||x.reference!==issues[i-1].reference);
 return {format,version,components,withoutId,uniqueIds:unique.length,declaredEdges:edges.length,resolvedEdges,ignoredRelationships,explicitEmpty,withoutDeclaration,cyclicComponents,issues:dedup};
}
export function dependencySummary(review:DependencyReview,digest:string,scope:string):string{
 if(!/^[a-f0-9]{64}$/.test(digest)||!scope.trim()||scope.length>1024||/[\x00-\x1f\x7f]/.test(scope))throw new Error('Source digest and reviewed scope required');
 const {issues,...counts}=review;const categories:Record<string,number>=Object.create(null);for(const issue of issues)categories[issue.kind]=(categories[issue.kind]??0)+1;
 return JSON.stringify({schema_version:1,kind:'sbom-dependency-structure-review',source_sha256:digest,scope:scope.trim(),counts,issue_categories:categories,limitation:'Declared component/package relationships only. No raw identifiers, runtime reachability, authorization, vulnerability or finding inference. Missing declarations are not absence of dependencies.'},null,2);
}
