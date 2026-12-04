/** Offline review of explicitly supplied report summaries, not a vulnerability scanner. */
export const MAX_REPORT_BYTES=8*1024*1024;
const MAX_ROWS=10000;
export type ReportKind='sarif'|'cyclonedx'|'spdx';
export type ReportRow={id:string;name:string;category:string;detail:string;source:string};
export type OfflineReport={kind:ReportKind;version:string;rows:ReportRow[]};
const object=(v:unknown):Record<string,unknown>=>{if(!v||typeof v!=='object'||Array.isArray(v))throw new Error('Expected report object');return v as Record<string,unknown>;};
const list=(v:unknown):unknown[]=>{if(v===undefined)return [];if(!Array.isArray(v)||v.length>MAX_ROWS)throw new Error('Invalid or oversized report array');return v;};
function text(v:unknown,limit:number,required=false):string{
 if(v===undefined&&!required)return '';
 if(typeof v!=='string'||v.length>limit||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(v)||required&&!v.trim())throw new Error('Invalid or oversized report field');
 return v.trim();
}
export function readOfflineReport(raw:string):OfflineReport{
 if(new TextEncoder().encode(raw).length>MAX_REPORT_BYTES)throw new Error('Report exceeds 8 MiB');
 const root=object(JSON.parse(raw));const rows:ReportRow[]=[];
 const add=(row:ReportRow)=>{if(rows.length>=MAX_ROWS)throw new Error('Report exceeds 10,000 rows');rows.push(row);};
 if(root.version==='2.1.0'&&Array.isArray(root.runs)){
  for(const [ri,entry] of list(root.runs).entries()){
   const run=object(entry),driver=object(object(run.tool).driver),source=text(driver.name,256,true);
   for(const [i,result] of list(run.results).entries()){
    const r=object(result),msg=object(r.message),level=r.level??'unspecified';
    if(typeof level!=='string'||!['none','note','warning','error','unspecified'].includes(level))throw new Error('Unsupported SARIF level');
    // Do not import snippets, locations, fixes, fingerprints, external references or properties.
    const rule=text(r.ruleId,512)||'Unspecified rule';
    const message=text(msg.text,8192)||text(msg.markdown,8192)||text(msg.id,512)||'No inline message';
    add({id:`run${ri+1}.result${i+1}`,name:rule,category:level,detail:message,source});
   }
  }
  return {kind:'sarif',version:'2.1.0',rows};
 }
 if(root.bomFormat==='CycloneDX'&&typeof root.specVersion==='string'&&['1.4','1.5','1.6','1.7'].includes(root.specVersion)){
  function component(rawComponent:unknown,id:string,depth:number){
   if(depth>16)throw new Error('Component nesting exceeds 16 levels');
   const c=object(rawComponent),name=text(c.name,512,true),group=text(c.group,512),version=text(c.version,512),type=text(c.type,128,true);
   // Only component identity metadata; no embedded credentials, vulnerabilities or dependency inference.
   add({id,name:group?`${group}/${name}`:name,category:type,detail:version||'Version unspecified',source:text(c.purl,2048)||text(c['bom-ref'],512)||'No component identifier'});
   for(const [i,child] of list(c.components).entries())component(child,`${id}.${i+1}`,depth+1);
  }
  if(root.metadata!==undefined){const meta=object(root.metadata);if(meta.component!==undefined)component(meta.component,'metadata.component',0);}
  for(const [i,c] of list(root.components).entries())component(c,`component${i+1}`,0);
  return {kind:'cyclonedx',version:root.specVersion,rows};
 }
 if(root.spdxVersion==='SPDX-2.2'||root.spdxVersion==='SPDX-2.3'){
  const seen=new Set<string>();
  for(const [i,entry] of list(root.packages).entries()){
   const pkg=object(entry),id=text(pkg.SPDXID,512,true),name=text(pkg.name,512,true);
   if(!/^SPDXRef-[A-Za-z0-9.-]+$/.test(id)||seen.has(id))throw new Error('Invalid or duplicate SPDX package identifier');
   seen.add(id);
   const purls=new Set<string>();
   for(const ext of list(pkg.externalRefs)){
    const ref=object(ext);
    if(ref.referenceCategory==='PACKAGE-MANAGER'&&ref.referenceType==='purl'){
     const locator=text(ref.referenceLocator,2048,true);
     if(!locator.startsWith('pkg:'))throw new Error('Invalid SPDX package URL prefix');
     purls.add(locator);
    }
   }
   if(purls.size>1)throw new Error('Ambiguous SPDX package URL declarations');
   add({id:`package${i+1}`,name,category:'package',detail:text(pkg.versionInfo,512)||'Version unspecified',source:[...purls][0]||id});
  }
  return {kind:'spdx',version:root.spdxVersion,rows};
 }
 throw new Error('Expected SARIF 2.1.0, CycloneDX JSON 1.4–1.7 or SPDX JSON 2.2/2.3');
}
export function filterReport(rows:readonly ReportRow[],query:string,category:string):ReportRow[]{
 const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 return rows.filter(r=>(!category||r.category===category)&&words.every(w=>`${r.name} ${r.detail} ${r.source}`.toLowerCase().includes(w)));
}
export function reportSummary(report:OfflineReport,ids:ReadonlySet<string>,digest:string,context:string):string{
 if(!/^[a-f0-9]{64}$/.test(digest)||!context.trim()||context.length>1024||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(context))throw new Error('Source digest and review context required');
 if(!ids.size||ids.size>100)throw new Error('Select between 1 and 100 rows');
 const rows=report.rows.filter(r=>ids.has(r.id));if(rows.length!==ids.size)throw new Error('Unknown report row');
 const body={schema_version:1,kind:report.kind,format_version:report.version,source_sha256:digest,review_context:context.trim(),source_row_count:report.rows.length,selected_rows:rows,limitation:'Partial source summary. Unverified tool statements or component declarations; not a confirmed finding or a complete inventory. Original report not stored.'};
 const result=JSON.stringify(body,null,2);if(new TextEncoder().encode(result).length>4*1024*1024)throw new Error('Summary exceeds evidence size limit');return result;
}
