import {useState} from 'react';
import {compareRelease,reviewInterval} from './version-review';
import type {VersionScheme} from './version-review';
export function VersionReview(){
 const [scheme,setScheme]=useState<VersionScheme>('semver'),[version,setVersion]=useState(''),[lower,setLower]=useState(''),[upper,setUpper]=useState(''),[li,setLi]=useState(true),[ui,setUi]=useState(false),[confirmed,setConfirmed]=useState(false);
 let result='',error='';
 if(confirmed&&version.trim()&&(lower.trim()||upper.trim()))try{
  const r=reviewInterval(version,scheme,lower.trim()?{value:lower,inclusive:li}:null,upper.trim()?{value:upper,inclusive:ui}:null);
  const parts=[`The supplied release is ${r==='inside'?'inside':r==='below'?'below':'above'} the supplied interval.`];
  if(lower.trim())parts.push(`Lower boundary: ${['less than','equal to','greater than'][Math.sign(compareRelease(version,lower,scheme))+1]}.`);
  if(upper.trim())parts.push(`Upper boundary: ${['less than','equal to','greater than'][Math.sign(compareRelease(version,upper,scheme))+1]}.`);
  result=parts.join(' ');
 }catch(e){error=e instanceof Error?e.message:'Invalid release input';}
 return <details className="advice-course"><summary>Release-order arithmetic (manual inputs)</summary><div className="pipe-form">
 <p className="subtle">Use only independently documented versions of the same product and release scheme. This calculator does not identify a product, select an advisory, decide applicability, infer patch state or change a condition verdict. Choose Debian ordering only for documented Debian-format package revisions; other vendor-specific formats require their own comparator.</p>
 <label>Ordering convention<select value={scheme} onChange={e=>{setScheme(e.target.value as VersionScheme);setConfirmed(false);}}><option value="semver">Semantic Versioning 2.0</option><option value="numeric">Decimal dotted ordering (missing components are zero)</option><option value="debian">Debian package version ordering</option></select></label>
 <label>Release<input maxLength={256} spellCheck={false} value={version} onChange={e=>{setVersion(e.target.value);setConfirmed(false);}}/></label>
 <label>Lower bound (optional)<input maxLength={256} spellCheck={false} value={lower} onChange={e=>{setLower(e.target.value);setConfirmed(false);}}/></label>
 <label><input type="checkbox" checked={li} onChange={e=>{setLi(e.target.checked);setConfirmed(false);}}/> Include lower bound</label>
 <label>Upper bound (optional)<input maxLength={256} spellCheck={false} value={upper} onChange={e=>{setUpper(e.target.value);setConfirmed(false);}}/></label>
 <label><input type="checkbox" checked={ui} onChange={e=>{setUi(e.target.checked);setConfirmed(false);}}/> Include upper bound</label>
 <label><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/> I independently established the release ordering convention and the meaning of the supplied boundaries.</label>
 {result&&<p role="status">{result}</p>}{error&&<p role="alert" className="pipe-warning">{error}</p>}
 <p className="subtle">SemVer build metadata does not affect precedence. Numeric dotted ordering is not a universal version convention. Debian ordering includes epoch, upstream version, revision and tilde precedence. Ordering alone does not establish patch state. No automatic transfer to the worksheet.</p></div></details>;
}
