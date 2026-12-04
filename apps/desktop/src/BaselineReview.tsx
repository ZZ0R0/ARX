import {useState} from 'react';
import {baselineSummary,comparePolicy,parsePolicyExtract} from './baseline-review';
import type {BaselineRow} from './baseline-review';
export function BaselineReview(){
 const [expected,setExpected]=useState(''),[observed,setObserved]=useState(''),[baselineSource,setBaselineSource]=useState(''),[observationSource,setObservationSource]=useState(''),[confirmed,setConfirmed]=useState(false),[filter,setFilter]=useState('all'),[page,setPage]=useState(0),[notice,setNotice]=useState('');
 let rows:BaselineRow[]=[],error='',summary='';
 if(confirmed)try{rows=comparePolicy(parsePolicyExtract(expected),parsePolicyExtract(observed));summary=baselineSummary(rows,baselineSource,observationSource);}catch(e){error=e instanceof Error?e.message:'Invalid extract';}
 const visible=rows.filter(r=>filter==='all'||r.status===filter),pages=Math.max(1,Math.ceil(visible.length/25)),index=Math.min(page,pages-1);
 const reset=()=>{setConfirmed(false);setPage(0);setNotice('');};
 return <details className="advice-course"><summary>Compare approved policy and observed settings</summary><div className="pipe-form">
 <p className="subtle">Use two minimized extracts of the same configuration layer and instance. Each line contains a setting identifier, a tab, then its already reviewed, non-sensitive value. This does not parse raw configuration files, evaluate overrides or query a host. Never paste passwords, keys, tokens or complete configuration files.</p>
 <label>Approved policy source<input value={baselineSource} maxLength={512} onChange={e=>{setBaselineSource(e.target.value);reset();}} placeholder="Policy ID and revision"/></label>
 <label>Approved policy extract<textarea value={expected} maxLength={262144} rows={5} spellCheck={false} onChange={e=>{setExpected(e.target.value);reset();}} placeholder={'logging.level\tinfo\nretention.days\t30'}/></label>
 <label>Observed source<input value={observationSource} maxLength={512} onChange={e=>{setObservationSource(e.target.value);reset();}} placeholder="Reviewed source, instance and capture time"/></label>
 <label>Observed extract<textarea value={observed} maxLength={262144} rows={5} spellCheck={false} onChange={e=>{setObserved(e.target.value);reset();}} placeholder={'logging.level\tinfo\nretention.days\t14'}/></label>
 <label><input type="checkbox" checked={confirmed} onChange={e=>{setConfirmed(e.target.checked);setPage(0);setNotice('');}}/> I verified the scope, comparable units, configuration layer and absence of secrets in these extracts.</label>
 {error&&<p role="alert" className="pipe-warning">{error}</p>}
 {!!rows.length&&!error&&<><p>{(['equal','different','missing','not-covered'] as const).map(s=>`${s}: ${rows.filter(r=>r.status===s).length}`).join(' · ')}</p><label>Filter<select value={filter} onChange={e=>{setFilter(e.target.value);setPage(0);}}><option value="all">All settings</option><option value="equal">Equal</option><option value="different">Different</option><option value="missing">Missing from observation</option><option value="not-covered">Not covered by baseline</option></select></label>
 {visible.slice(index*25,(index+1)*25).map(r=><article className="record" key={r.key}><strong style={{overflowWrap:'anywhere'}}>{r.key} · {r.status}</strong><p style={{overflowWrap:'anywhere'}}>Expected: {r.expected??'(not declared)'} · Observed: {r.observed??'(not declared)'}</p></article>)}
 <div className="reference-page"><button type="button" disabled={index===0} onClick={()=>setPage(index-1)}>Previous</button><span>{index+1}/{pages}</span><button type="button" disabled={index+1>=pages} onClick={()=>setPage(index+1)}>Next</button></div>
 <button type="button" onClick={()=>{void navigator.clipboard.writeText(summary).then(()=>setNotice('Summary copied (values omitted).'),()=>setNotice('Clipboard unavailable; select the summary below.'));}}>Copy review summary</button><textarea readOnly value={summary} rows={5} aria-label="Review summary (setting values omitted)"/>{notice&&<p role="status">{notice}</p>}</>}
 <p className="subtle">The extracts remain local to this view. Only the explicit summary omits values; review the setting identifiers and provenance before copying. No change to a finding or investigation is automatic.</p>
 </div></details>;
}
