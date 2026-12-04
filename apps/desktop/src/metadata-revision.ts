/** Compare explicitly selected revisions of a single documentary record. No inference about security posture. */
export type RevisionField={label:string;before:string|null;after:string|null;status:'equal'|'different'|'unresolved'};
type Field=[string,string,RegExp];
const httpFlags=['Strict-Transport-Security','Content-Security-Policy','X-Content-Type-Options','Referrer-Policy','Cache-Control'];
const fields:Record<string,Field[]>={
 http:[['Status','HTTP response observed: ',/^HTTP\/(?:1\.0|1\.1|2(?:\.0)?|3(?:\.0)?) status [1-5]\d{2}$/],...httpFlags.map((name):Field=>[name,`HTTP ${name}: `,/^(?:not )?present in this response; effectiveness not assessed$/])],
 certificate:[['notBefore','Certificate notBefore reported: ',/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/],['notAfter','Certificate notAfter reported: ',/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/],['Certificate fingerprint','Certificate SHA-256 fingerprint reported: ',/^(?:[A-Fa-f0-9]{2}:){31}[A-Fa-f0-9]{2}$/]],
 'dns-soa':[['Response status','DNS response status reported: ',/^NOERROR$/],['AA flag','DNS authoritative answer bit reported: ',/^(?:set|not set)$/],['TTL','SOA record TTL reported: ',/^\d{1,10} seconds$/],['Serial','SOA serial reported: ',/^\d{1,10}$/],['Timers','SOA timers reported: ',/^refresh \d{1,10}, retry \d{1,10}, expire \d{1,10}, minimum \d{1,10} seconds$/]],
 'ssh-fingerprint':[['Algorithm','SSH public key algorithm reported: ',/^(?:RSA|DSA|ECDSA|ED25519|ED25519-SK|ECDSA-SK)$/],['Reported length','SSH public key length reported: ',/^\d{1,5} bits$/],['Fingerprint','SSH public key SHA-256 fingerprint reported: ',/^SHA256:[A-Za-z0-9+/]{42}[AEIMQUYcgkosw048]$/]],
};
function extract(kind:string,notes:string,field:Field):string|null{
 if(notes.length>8192)return null;
 const [label,prefix,pattern]=field;
 const values=notes.trim().replace(/\.$/,'').split('. ').filter(x=>x.startsWith(prefix)).map(x=>x.slice(prefix.length));
 if(values.length!==1||!pattern.test(values[0]))return null;
 const value=values[0];
 if(kind==='certificate'&&label!=='Certificate fingerprint'){
  const time=Date.parse(value),canonical=value.length===20?value.slice(0,-1)+'.000Z':value;
  if(Number(value.slice(0,4))<1000||!Number.isFinite(time)||new Date(time).toISOString()!==canonical)return null;
  return canonical;
 }
 if(kind==='certificate')return value.toUpperCase();
 if(kind==='dns-soa'&&['TTL','Serial','Timers'].includes(label)){
  const numbers=value.match(/\d+/g)??[];if(numbers.some(x=>Number(x)>4294967295))return null;
  return value.replace(/\d+/g,x=>String(Number(x)));
 }
 if(kind==='ssh-fingerprint'&&label==='Reported length'){
  const n=Number(value.split(' ')[0]);if(n<1||n>16384)return null;return `${n} bits`;
 }
 return value;
}
export function compareMetadataRevisions(kind:string,before:string,after:string):RevisionField[]{
 if(!Object.prototype.hasOwnProperty.call(fields,kind))return [];
 const rows=fields[kind].map(field=>({label:field[0],before:extract(kind,before,field),after:extract(kind,after,field)}));
 if(kind==='certificate')for(const side of ['before','after'] as const){
  const a=rows[0][side],b=rows[1][side];if(a&&b&&a>b){rows[0][side]=null;rows[1][side]=null;}
 }
 return rows.map(r=>({...r,status:r.before===null||r.after===null?'unresolved':r.before===r.after?'equal':'different'}));
}
