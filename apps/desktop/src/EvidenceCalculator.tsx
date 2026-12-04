import {useState} from 'react';
import type {MetadataFormat} from './metadata-facts';
import {certificateInterval,compareSerials,compareSshFingerprints,calculatorInputs} from './evidence-calculations';
import type {CalculatorRecord} from './evidence-calculations';
const messages={before:'Before the reported interval.',within:'Inside the reported interval, including its endpoints.',after:'After the reported interval.',equal:'The two supplied values are equal.',forward:'The second serial follows the first under RFC 1982 arithmetic.',backward:'The second serial precedes the first under RFC 1982 arithmetic.',undefined:'The serial distance is 2^31; their ordering is undefined.',different:'The two supplied digest strings differ.'};
export function EvidenceCalculator({kind,records=[]}:{kind:MetadataFormat;records?:CalculatorRecord[]}){
 const [a,setA]=useState(''),[b,setB]=useState(''),[c,setC]=useState(''),[selected,setSelected]=useState(''),[source,setSource]=useState('');
 const cert=kind==='certificate',dns=kind==='dns-soa',ssh=kind==='ssh-fingerprint';
 if(!cert&&!dns&&!ssh)return null;
 const title=cert?'Reported certificate interval':dns?'DNS serial arithmetic':'SSH fingerprint comparison';
 const choices=records.filter(r=>r.kind===kind).flatMap(r=>{const values=calculatorInputs(kind,r.notes);return values?[{record:r,values}]:[];});
 const pick=()=>{const row=choices.find(x=>x.record.id===selected);if(!row)return;setA(row.values.a);setB(row.values.b);setC('');setSource(`Record ${row.record.id} · revision ${row.record.revision} · ${row.record.source}`);};
 let message='',error='';
 if(a.trim()&&b.trim()&&(!cert||c.trim()))try{const result=cert?certificateInterval(a,b,c):dns?compareSerials(a,b):compareSshFingerprints(a,b);message=messages[result];}catch(e){error=e instanceof Error?e.message:'Invalid input';}
 return <details className="advice-course"><summary>Offline interpretation · {title}</summary><div className="pipe-form">
 <p className="subtle">{cert?'Use both bounds from one certificate and an explicit observation or review time. This does not verify certificate trust.':dns?'Compare serials only for the same zone and independently documented captures. This does not establish freshness.':'Compare independently recorded public fingerprints for the same intended key and role. Equality does not establish identity or trust.'}</p>
 {choices.length>0&&<><label>Use a recorded observation<select value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Choose a record</option>{choices.map(x=><option key={x.record.id} value={x.record.id}>{x.record.id} · revision {x.record.revision}</option>)}</select></label><button type="button" disabled={!choices.some(x=>x.record.id===selected)} onClick={pick}>Use recorded values</button></>}
 {source&&<small style={{overflowWrap:'anywhere'}}>Input source: {source}. Editing recorded fields clears this binding.</small>}
 <label>{cert?'notBefore (UTC)':dns?'Previous serial':'First public fingerprint'}<input value={a} maxLength={64} spellCheck={false} onChange={e=>{setA(e.target.value);if(!dns)setSource('');}}/></label>
 <label>{cert?'notAfter (UTC)':dns?'Current serial':'Second public fingerprint'}<input value={b} maxLength={64} spellCheck={false} onChange={e=>{setB(e.target.value);if(!ssh)setSource('');}}/></label>
 {cert&&<label>Review instant (UTC)<input value={c} maxLength={32} placeholder="2026-12-04T00:00:00Z" spellCheck={false} onChange={e=>setC(e.target.value)}/></label>}
 {message&&<p role="status">{message}</p>}{error&&<p role="alert" className="pipe-warning">{error}</p>}
 <p className="subtle">Local calculation only. Nothing is saved automatically; record the source and interpretation in the investigation outcome.</p>
 </div></details>;
}
