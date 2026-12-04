/** Compare two deliberately minimized documentary policy extracts, not live systems. */
export type BaselineRow={key:string;expected:string|null;observed:string|null;status:'equal'|'different'|'missing'|'not-covered'};
const MAX_BYTES=256*1024,MAX_ROWS=512;
export function parsePolicyExtract(raw:string):Map<string,string>{
 if(new TextEncoder().encode(raw).length>MAX_BYTES)throw new Error('Policy extract exceeds 256 KiB.');
 const out=new Map<string,string>();
 for(const [i,line] of raw.replace(/\r\n/g,'\n').split('\n').entries()){
  if(!line.trim()||line.startsWith('#'))continue;
  const p=line.split('\t');
  if(p.length!==2||!/^[A-Za-z0-9][A-Za-z0-9_.:/-]{0,127}$/.test(p[0])||!p[1].trim()||p[1].length>256||/[\x00-\x1f\x7f]/.test(p[1]))throw new Error(`Line ${i+1}: expected a setting identifier, one tab and a non-empty printable value (max 256 characters).`);
  if(out.has(p[0]))throw new Error(`Line ${i+1}: duplicate setting identifier.`);
  if(out.size>=MAX_ROWS)throw new Error('Policy extract exceeds 512 settings.');
  out.set(p[0],p[1]);
 }
 if(!out.size)throw new Error('Supply at least one setting.');
 return out;
}
export function comparePolicy(expected:ReadonlyMap<string,string>,observed:ReadonlyMap<string,string>):BaselineRow[]{
 return [...new Set([...expected.keys(),...observed.keys()])].sort().map(key=>{
  const a=expected.get(key)??null,b=observed.get(key)??null;
  return {key,expected:a,observed:b,status:a===null?'not-covered':b===null?'missing':a===b?'equal':'different'};
 });
}
export function baselineSummary(rows:readonly BaselineRow[],baselineSource:string,observationSource:string):string{
 const sources=[baselineSource,observationSource].map(s=>s.trim());
 if(sources.some(s=>!s||s.length>512||/[\x00-\x1f\x7f]/.test(s)))throw new Error('Supply both single-line source descriptions (max 512 characters).');
 // Deliberately omit the setting values from the transferable summary.
 return ['Documentary baseline comparison',`Baseline source: ${sources[0]}`,`Observation source: ${sources[1]}`,'Exact string comparison; no inference about effective configuration, access, vulnerability or compliance.',...rows.map(r=>`${r.key}: ${r.status}`)].join('\n');
}
