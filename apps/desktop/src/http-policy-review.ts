import {readPolicy,reviewControls} from './policy-controls';
import type {Policy,Result} from './policy-controls';

// Only a single already collected, minimized response is accepted. No request generation.
export const MAX_HTTP_POLICY_BYTES=64*1024;
export const HTTP_POLICY_KEYS=[
 'response.status','hsts.present','hsts.max-age','hsts.include-subdomains',
 'nosniff.present','nosniff.value','referrer-policy.present','referrer-policy.value',
 'csp.present','csp-report-only.present','cache-control.present',
 'cache-control.no-store','cache-control.private','cache-control.no-cache',
 'cache-control.max-age'
] as const;
const headers=['strict-transport-security','x-content-type-options','referrer-policy','content-security-policy','content-security-policy-report-only','cache-control'];
const referrers=new Set(['no-referrer','no-referrer-when-downgrade','origin','origin-when-cross-origin','same-origin','strict-origin','strict-origin-when-cross-origin','unsafe-url']);
const decimal=(s:string):string|undefined=>/^\d{1,20}$/.test(s)?BigInt(s).toString():undefined;
// Deliberately conservative: quoted extensions, duplicate directives and invalid tokens
// are not interpreted. Other well-formed tokens are ignored; no arbitrary values exported.
function directives(raw:string,separator:string):Map<string,string|null>|undefined{
 const parts=raw.split(separator),out=new Map<string,string|null>();
 if(parts.length>64)return undefined;
 for(const part of parts){
  const m=/^([A-Za-z][A-Za-z0-9_-]*)(?:[ \t]*=[ \t]*([A-Za-z0-9._-]+))?$/.exec(part.trim());
  if(!m)return undefined;
  const k=m[1].toLowerCase();if(out.has(k))return undefined;
  out.set(k,m[2]??null);
 }
 return out;
}
export function parseHttpPolicyResponse(raw:string):Map<string,string>{
 if(!raw.trim()||new TextEncoder().encode(raw).length>MAX_HTTP_POLICY_BYTES||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(raw))throw new Error('Expected a nonempty minimized response header block up to 64 KiB');
 const lines=raw.replace(/\r\n/g,'\n').split('\n');
 const first=lines.shift()??'';
 const status=/^HTTP\/(?:1\.[01]|2(?:\.0)?|3(?:\.0)?)[ \t]+([1-5]\d{2})(?:[ \t]+[^\r\n]*)?$/.exec(first);
 if(!status)throw new Error('Expected one HTTP response status line');
 const values=new Map<string,string[]>();let ended=false;
 for(const line of lines){
  if(line===''){ended=true;continue;}
  if(ended)throw new Error('Response body or multiple response blocks are not supported');
  const m=/^([!#$%&'*+.^_`|~0-9A-Za-z-]+):[ \t]*([^\r\n]*)$/.exec(line);
  if(!m||line.length>8192)throw new Error('Malformed or oversized response header');
  const k=m[1].toLowerCase();if(!headers.includes(k))continue;
  const a=values.get(k)??[];a.push(m[2].trim());values.set(k,a);
 }
 const result=new Map<string,string>([['response.status',status[1]]]);
 const single=(key:string):string|undefined=>{const a=values.get(key);return a?.length===1&&a[0]?a[0]:undefined;};
 const present=(key:string,name:string)=>result.set(name,values.has(key)?'yes':'no');
 present('strict-transport-security','hsts.present');present('x-content-type-options','nosniff.present');present('referrer-policy','referrer-policy.present');present('content-security-policy','csp.present');present('content-security-policy-report-only','csp-report-only.present');present('cache-control','cache-control.present');
 const hsts=single('strict-transport-security');
 if(hsts){const d=directives(hsts,';');const max=d?.get('max-age');const n=typeof max==='string'?decimal(max):undefined;
  if(d&&n!==undefined&&(!d.has('includesubdomains')||d.get('includesubdomains')===null)){
   result.set('hsts.max-age',n);result.set('hsts.include-subdomains',d.has('includesubdomains')?'yes':'no');
  }
 }
 const nosniff=single('x-content-type-options');if(nosniff?.toLowerCase()==='nosniff')result.set('nosniff.value','nosniff');
 const referrer=single('referrer-policy');if(referrer&&referrers.has(referrer))result.set('referrer-policy.value',referrer);
 const cache=single('cache-control');if(cache){const d=directives(cache,',');
  if(d){
   for(const flag of ['no-store','private','no-cache'])if(!d.has(flag)||d.get(flag)===null)result.set('cache-control.'+flag,d.has(flag)?'yes':'no');
   const max=d.get('max-age');const n=typeof max==='string'?decimal(max):undefined;if(n!==undefined)result.set('cache-control.max-age',n);
  }
 }
 return result;
}
export function readHttpPolicy(raw:string):Policy{
 const p=readPolicy(raw);
 if(p.controls.length>32)throw new Error('At most 32 HTTP policy controls');
 for(const c of p.controls){
  if(!(HTTP_POLICY_KEYS as readonly string[]).includes(c.key)||c.test.op==='present'||c.test.op==='contains-all')throw new Error('Unsupported normalized HTTP key or operator');
  const numeric=c.key==='response.status'||c.key.endsWith('.max-age');
  if(c.test.op==='integer-range'){if(!numeric)throw new Error('Integer ranges require a numeric key');continue;}
  const accepted=(v:string):boolean=>numeric?(c.key==='response.status'?/^[1-5]\d{2}$/.test(v):decimal(v)===v):c.key==='nosniff.value'?v==='nosniff':c.key==='referrer-policy.value'?referrers.has(v):v==='yes'||v==='no';
  if(!(c.test.op==='exact'?[c.test.value]:c.test.values).every(accepted))throw new Error('Policy value incompatible with normalized HTTP key');
 }
 return p;
}
export function evaluateHttpPolicy(policy:Policy,observed:ReadonlyMap<string,string>):Result[]{return reviewControls(policy,observed);}
export type CaptureReview={sha256:string;results:Result[]};
export function summarizeHttpPolicyBatch(policy:Policy,policyHash:string,captures:readonly CaptureReview[],scope:string):string{
 if(!/^[a-f0-9]{64}$/.test(policyHash)||!captures.length||captures.length>20||captures.some(c=>!/^[a-f0-9]{64}$/.test(c.sha256)))throw new Error('Invalid capture or policy digest');
 if(!scope.trim()||scope.length>512||/[\x00-\x1f\x7f]/.test(scope))throw new Error('Provide a bounded reviewed scope');
 return JSON.stringify({schema_version:1,kind:'http-documentary-policy-review',policy:{id:policy.id,revision:policy.revision,sha256:policyHash},reviewed_scope:scope,limitations:'Explicitly supplied redacted response headers only. No live verification, body analysis, policy effectiveness, compliance or vulnerability verdict. Unsupported and ambiguous values are unresolved.',captures:captures.map((c,i)=>({capture:i+1,sha256:c.sha256,results:c.results.map(({id,key,operator,status,reason})=>({id,key,operator,status,reason}))}))},null,2)+'\n';
}
