/** Offline summary of a single already-collected SOA answer, not a DNS client. */
export function summarizeDnsSoa(raw:string):string[]{
 if(!raw.trim()||new TextEncoder().encode(raw).length>8192||raw.includes('\0'))throw new Error('Provide one SOA answer or one dig response up to 8 KiB.');
 const lines=raw.trim().split(/\r?\n/);let record:string;let response:string[]=[];
 if(lines.length===1){record=lines[0];}
 else {
  const headers=lines.filter(x=>x.startsWith(';; ->>HEADER<<-'));
  const sections=lines.filter(x=>x===';; ANSWER SECTION:');
  const flagLines=lines.filter(x=>x.startsWith(';; flags:'));
  if(headers.length!==1||sections.length!==1||flagLines.length!==1)throw new Error('Expected exactly one complete dig response with an ANSWER SECTION.');
  const code=/\bstatus: (NOERROR),/.exec(headers[0]);
  const flags=/^;; flags: ([a-z ]+); QUERY: \d+, ANSWER: 1, AUTHORITY: \d+, ADDITIONAL: \d+\s*$/.exec(flagLines[0]);
  if(!code||!flags)throw new Error('Expected a NOERROR response containing exactly one answer; record other outcomes as notes.');
  const list:string[]=[];
  for(const line of lines.slice(lines.indexOf(sections[0])+1)){if(line.startsWith(';;')||!line.trim())break;list.push(line);}
  if(list.length!==1)throw new Error('Expected exactly one SOA answer record.');
  record=list[0];
  response=[`DNS response status reported: ${code[1]}.`,`DNS authoritative answer bit reported: ${flags[1].split(' ').includes('aa')?'set':'not set'}.`];
 }
 const parts=record.trim().split(/\s+/);
 const dns=(s:string)=>s.length<=254&&s.endsWith('.')&&(s==='.'||s.slice(0,-1).split('.').every(x=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(x)));
 const uint=(s:string)=>/^\d{1,10}$/.test(s)&&Number(s)<=4294967295;
 if(parts.length!==11||!dns(parts[0])||!uint(parts[1])||parts[2].toUpperCase()!=='IN'||parts[3].toUpperCase()!=='SOA'||!dns(parts[4])||!dns(parts[5])||!parts.slice(6).every(uint))throw new Error('Expected owner TTL IN SOA primary contact serial refresh retry expire minimum (absolute names, unsigned 32-bit values).');
 const [serial,refresh,retry,expire,minimum]=parts.slice(6).map(Number);
 return [...response,`SOA record TTL reported: ${Number(parts[1])} seconds.`,`SOA serial reported: ${serial}.`,`SOA timers reported: refresh ${refresh}, retry ${retry}, expire ${expire}, minimum ${minimum} seconds.`,`Owner, primary and contact names omitted; one excerpt does not establish authority, reachability or scope.`];
}
