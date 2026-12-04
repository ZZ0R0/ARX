import {useState} from 'react';
import type {MetadataFormat} from './metadata-facts';
import {certificateInterval,compareSerials,compareSshFingerprints} from './evidence-calculations';
const messages={before:'Before the reported interval.',within:'Inside the reported interval, including its endpoints.',after:'After the reported interval.',equal:'The two supplied values are equal.',forward:'The second serial follows the first under RFC 1982 arithmetic.',backward:'The second serial precedes the first under RFC 1982 arithmetic.',undefined:'The serial distance is 2^31; their ordering is undefined.',different:'The two supplied digest strings differ.'};
export function EvidenceCalculator({kind}:{kind:MetadataFormat}){
 const [a,setA]=useState(''),[b,setB]=useState(''),[c,setC]=useState('');
 const cert=kind==='certificate',dns=kind==='dns-soa',ssh=kind==='ssh-fingerprint';
 if(!cert&&!dns&&!ssh)return null;
 const title=cert?'Reported certificate interval':dns?'DNS serial arithmetic':'SSH fingerprint comparison';
 let message='',error='';
 if(a.trim()&&b.trim()&&(!cert||c.trim()))try{const result=cert?certificateInterval(a,b,c):dns?compareSerials(a,b):compareSshFingerprints(a,b);message=messages[result];}catch(e){error=e instanceof Error?e.message:'Invalid input';}
 return <details className="advice-course"><summary>Offline interpretation · {title}</summary><div className="pipe-form">
 <p className="subtle">{cert?'Use both bounds from one certificate and an explicit observation or review time. This does not verify certificate trust.':dns?'Compare serials only for the same zone and independently documented captures. This does not establish freshness.':'Compare independently recorded public fingerprints for the same intended key and role. Equality does not establish identity or trust.'}</p>
 <label>{cert?'notBefore (UTC)':dns?'Previous serial':'First public fingerprint'}<input value={a} maxLength={64} spellCheck={false} onChange={e=>setA(e.target.value)}/></label>
 <label>{cert?'notAfter (UTC)':dns?'Current serial':'Second public fingerprint'}<input value={b} maxLength={64} spellCheck={false} onChange={e=>setB(e.target.value)}/></label>
 {cert&&<label>Review instant (UTC)<input value={c} maxLength={32} placeholder="2026-12-04T00:00:00Z" spellCheck={false} onChange={e=>setC(e.target.value)}/></label>}
 {message&&<p role="status">{message}</p>}{error&&<p role="alert" className="pipe-warning">{error}</p>}
 <p className="subtle">Local calculation only. Nothing is saved automatically; record the source and interpretation in the investigation outcome.</p>
 </div></details>;
}
