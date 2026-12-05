import type {OfflineReport,ReportRow} from './offline-report';
export type ChangeKind='added'|'removed'|'changed'|'unchanged'|'ambiguous'|'unresolved';
export type InventoryChange={id:string;kind:ChangeKind;coordinate:string;before:ReportRow[];after:ReportRow[];reason:string};
// Deliberately conservative subset: plain, versioned package URLs without qualifiers,
// subpaths or encoded coordinates. Never guess a package identity from its display name.
function coordinate(row:ReportRow):string|null{
 const m=/^(pkg:[a-z][a-z0-9.+-]*\/(?:[A-Za-z0-9._~-]+\/)*[A-Za-z0-9._~-]+)@([A-Za-z0-9._~+:-]+)$/.exec(row.source);
 if(!m||m[2]!==row.detail||['NOASSERTION','NONE','Version unspecified'].includes(row.detail))return null;
 if(m[1].split('/').some(s=>s==='.'||s==='..'))return null;
 return m[1];
}
export function compareInventories(before:OfflineReport,after:OfflineReport):InventoryChange[]{
 if(!['cyclonedx','spdx'].includes(before.kind)||!['cyclonedx','spdx'].includes(after.kind))throw new Error('Choose two component inventories, not tool result files.');
 const index=new Map<string,{before:ReportRow[];after:ReportRow[]}>(),out:InventoryChange[]=[];
 for(const [side,report] of [['before',before],['after',after]] as const)for(const row of report.rows){
  const key=coordinate(row);
  if(!key){out.push({id:`unresolved:${side}:${row.id}`,kind:'unresolved',coordinate:row.name,before:side==='before'?[row]:[],after:side==='after'?[row]:[],reason:'No supported, unambiguous versioned PURL consistent with the declared version.'});continue;}
  const group=index.get(key)??{before:[],after:[]};group[side].push(row);index.set(key,group);
 }
 for(const [key,g] of index){
  const kind:ChangeKind=g.before.length>1||g.after.length>1?'ambiguous':!g.before.length?'added':!g.after.length?'removed':g.before[0].detail===g.after[0].detail?'unchanged':'changed';
  const reason=kind==='ambiguous'?'Multiple declarations; no automatic pairing.':kind==='added'?'Only in the supplied later inventory.':kind==='removed'?'Only in the supplied earlier inventory.':kind==='changed'?'Declared version strings differ; no version ordering or patch status inferred.':'Same exact coordinate and declared version; not proof of identical artifacts.';
  out.push({id:`coordinate:${key}`,kind,coordinate:key,...g,reason});
 }
 const rank:Record<ChangeKind,number>={ambiguous:0,unresolved:1,changed:2,added:3,removed:4,unchanged:5};
 return out.sort((a,b)=>rank[a.kind]-rank[b.kind]||(a.id<b.id?-1:a.id>b.id?1:0));
}
export function inventoryComparisonDocument(changes:readonly InventoryChange[],ids:ReadonlySet<string>,beforeDigest:string,afterDigest:string,context:string):string{
 if(!/^[a-f0-9]{64}$/.test(beforeDigest)||!/^[a-f0-9]{64}$/.test(afterDigest)||!context.trim()||context.length>1024||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(context))throw new Error('Two source digests and review context are required.');
 if(!ids.size||ids.size>100)throw new Error('Select between 1 and 100 comparison groups.');
 const selected=changes.filter(c=>ids.has(c.id));if(selected.length!==ids.size)throw new Error('Unknown comparison group.');
 if(selected.some(c=>c.before.length>5||c.after.length>5))throw new Error('Oversized ambiguous groups must be reviewed in the original inventories.');
 const result=JSON.stringify({schema_version:1,kind:'inventory-comparison',before_sha256:beforeDigest,after_sha256:afterDigest,context:context.trim(),comparison_group_count:changes.length,selected_groups:selected,limitation:'Partial comparison of declared inventory coordinates. No installation, removal, upgrade, patch status or vulnerability inference. Keep both original inventories.'},null,2);
 if(new TextEncoder().encode(result).length>4*1024*1024)throw new Error('Selected groups exceed evidence size limit.');return result;
}
