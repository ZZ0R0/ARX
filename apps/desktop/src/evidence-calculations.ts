/** Offline calculations on explicitly supplied documentary values. No clock or network. */
function utc(value:string):number {
 const s=value.trim();
 if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(s)||Number(s.slice(0,4))<1000)throw new Error('Use an explicit UTC instant: YYYY-MM-DDTHH:mm:ss[.sss]Z.');
 const time=Date.parse(s),canonical=s.length===20?s.slice(0,-1)+'.000Z':s;
 if(!Number.isFinite(time)||new Date(time).toISOString()!==canonical)throw new Error('Invalid UTC calendar instant.');
 return time;
}
export function certificateInterval(start:string,end:string,at:string):'before'|'within'|'after'{
 const a=utc(start),b=utc(end),t=utc(at);
 if(a>b)throw new Error('Validity interval is inverted.');
 return t<a?'before':t>b?'after':'within';
}
function serial(value:string):number {
 const s=value.trim();if(!/^\d{1,10}$/.test(s)||Number(s)>4294967295)throw new Error('Use an unsigned 32-bit decimal serial.');return Number(s);
}
export function compareSerials(previous:string,current:string):'equal'|'forward'|'backward'|'undefined'{
 const n=4294967296,d=(serial(current)-serial(previous)+n)%n;
 return d===0?'equal':d===n/2?'undefined':d<n/2?'forward':'backward';
}
function fingerprint(value:string):string{
 const s=value.trim();if(!/^SHA256:[A-Za-z0-9+/]{42}[AEIMQUYcgkosw048]$/.test(s))throw new Error('Use an OpenSSH SHA256: fingerprint with canonical unpadded base64.');return s;
}
export function compareSshFingerprints(a:string,b:string):'equal'|'different'{return fingerprint(a)===fingerprint(b)?'equal':'different';}

export type CalculatorRecord={id:string;revision:number;kind:string;notes:string;source:string};
// Extract only the existing adapter's documentary clauses; duplicate or invalid
// values are not used. These records are still user-reviewed statements, not trusted measurements.
export function calculatorInputs(kind:string,notes:string):{a:string;b:string}|null{
 if(notes.length>8192)return null;
 const extract=(prefix:string,pattern:RegExp)=>{if(notes.split(prefix).length!==2)return '';const values=Array.from(notes.matchAll(pattern),m=>m[1]);return values.length===1?values[0]:'';};
 try{
  if(kind==='certificate'){
   const a=extract('Certificate notBefore reported:',/(?:^|\. )Certificate notBefore reported: (\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z)\./g),b=extract('Certificate notAfter reported:',/(?:^|\. )Certificate notAfter reported: (\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z)\./g);
   if(!a||!b)return null;certificateInterval(a,b,a);return {a,b};
  }
  if(kind==='dns-soa'){const b=extract('SOA serial reported:',/(?:^|\. )SOA serial reported: (\d{1,10})\./g);if(!b)return null;compareSerials(b,b);return {a:'',b};}
  if(kind==='ssh-fingerprint'){const a=extract('SSH public key SHA-256 fingerprint reported:',/(?:^|\. )SSH public key SHA-256 fingerprint reported: (SHA256:[A-Za-z0-9+/]{43})\./g);if(!a)return null;compareSshFingerprints(a,a);return {a,b:''};}
 }catch{return null;}
 return null;
}
