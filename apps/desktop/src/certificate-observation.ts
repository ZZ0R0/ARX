/** Offline documentation of a single certificate metadata excerpt. No certificate trust decision. */
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function dateValue(value:string):string {
 const match=/^([A-Z][a-z]{2})\s+(\d{1,2}) (\d{2}):(\d{2}):(\d{2}) (\d{4}) GMT$/.exec(value);
 if(!match)throw new Error('Expected an OpenSSL GMT certificate date.');
 const month=months.indexOf(match[1]),day=Number(match[2]),hour=Number(match[3]),minute=Number(match[4]),second=Number(match[5]),year=Number(match[6]);
 if(month<0||year<1000||hour>23||minute>59||second>59||day<1||day>31)throw new Error('Invalid certificate date.');
 const d=new Date(Date.UTC(year,month,day,hour,minute,second));
 if(d.getUTCFullYear()!==year||d.getUTCMonth()!==month||d.getUTCDate()!==day)throw new Error('Invalid calendar date.');
 return d.toISOString();
}
export function summarizeCertificate(raw:string):string[]{
 if(!raw.trim()||new TextEncoder().encode(raw).length>8192||raw.includes('\0'))throw new Error('Provide one certificate metadata excerpt up to 8 KiB.');
 const fields=new Map<string,string>();
 for(const line of raw.replace(/\r\n/g,'\n').split('\n')){
  if(!line.trim())continue;
  const m=/^(notBefore|notAfter|SHA256 Fingerprint)=(.+)$/i.exec(line.trim());
  if(!m)throw new Error('Only notBefore, notAfter and SHA256 Fingerprint lines are supported. Do not paste keys or certificate bodies.');
  const key=m[1].toLowerCase();if(fields.has(key))throw new Error('Repeated certificate field; provide exactly one certificate.');
  fields.set(key,m[2].trim());
 }
 const start=fields.get('notbefore'),end=fields.get('notafter'),fingerprint=fields.get('sha256 fingerprint');
 const from=start?dateValue(start):null,to=end?dateValue(end):null;
 if(from&&to&&from>to)throw new Error('Certificate validity dates are inverted.');
 const notes:string[]=[];
 if(from)notes.push(`Certificate notBefore reported: ${from}.`);
 if(to)notes.push(`Certificate notAfter reported: ${to}.`);
 if(fingerprint){if(!/^[a-f0-9]{2}(:[a-f0-9]{2}){31}$/i.test(fingerprint))throw new Error('Expected a 32-byte colon-separated SHA-256 fingerprint.');notes.push(`Certificate SHA-256 fingerprint reported: ${fingerprint.toUpperCase()}.`);}
 if(!notes.length)throw new Error('No supported certificate metadata.');
 return [...notes,'Certificate metadata excerpt only; identity, trust chain and current validity not verified.'];
}
