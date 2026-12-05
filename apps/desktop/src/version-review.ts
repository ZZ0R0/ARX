/** Offline comparison of explicitly supplied release strings, not asset or advisory matching. */
import {compareDebian} from './debian-version';
export type VersionScheme='semver'|'numeric'|'debian';
export type VersionBound={value:string;inclusive:boolean};
const order=(a:string,b:string):number=>a===b?0:a<b?-1:1;
function numeric(a:string,b:string):number{
 const x=a.replace(/^0+(?=\d)/,''),y=b.replace(/^0+(?=\d)/,'');
 return x.length===y.length?order(x,y):Math.sign(x.length-y.length);
}
function release(value:string,scheme:VersionScheme):{core:string[];pre:string[]}{
 const s=value.trim();if(s.length>256)throw new Error('Release string exceeds 256 characters.');
 if(scheme==='numeric'){
  if(!/^\d+(?:\.\d+){0,15}$/.test(s))throw new Error('Numeric dotted releases accept decimal components only.');
  return {core:s.split('.'),pre:[]};
 }
 if(scheme!=='semver')throw new Error('Choose a supported version scheme.');
 const m=/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/.exec(s);
 if(!m)throw new Error('Use an unmodified SemVer release: MAJOR.MINOR.PATCH with optional prerelease/build identifiers.');
 const pre=m[4]?.split('.')??[];
 if(pre.some(x=>/^\d+$/.test(x)&&x.length>1&&x.startsWith('0')))throw new Error('Numeric prerelease identifiers cannot have leading zeros.');
 return {core:m.slice(1,4),pre};
}
export function compareRelease(a:string,b:string,scheme:VersionScheme):number{
 if(scheme==='debian')return compareDebian(a,b);
 const x=release(a,scheme),y=release(b,scheme);
 for(let i=0;i<Math.max(x.core.length,y.core.length);i++){
  const r=numeric(x.core[i]??'0',y.core[i]??'0');if(r)return r;
 }
 if(!x.pre.length||!y.pre.length)return x.pre.length===y.pre.length?0:x.pre.length?-1:1;
 for(let i=0;i<Math.min(x.pre.length,y.pre.length);i++){
  const l=x.pre[i],r=y.pre[i],ln=/^\d+$/.test(l),rn=/^\d+$/.test(r);
  const v=ln&&rn?numeric(l,r):ln!==rn?(ln?-1:1):order(l,r);if(v)return v;
 }
 return Math.sign(x.pre.length-y.pre.length);
}
export function reviewInterval(version:string,scheme:VersionScheme,lower:VersionBound|null,upper:VersionBound|null):'below'|'inside'|'above'{
 if(!lower&&!upper)throw new Error('Supply at least one explicitly reviewed boundary.');
 compareRelease(version,version,scheme);if(lower)compareRelease(lower.value,lower.value,scheme);if(upper)compareRelease(upper.value,upper.value,scheme);
 if(lower&&upper){const c=compareRelease(lower.value,upper.value,scheme);if(c>0||(c===0&&(!lower.inclusive||!upper.inclusive)))throw new Error('Interval is inverted or empty.');}
 if(lower){const c=compareRelease(version,lower.value,scheme);if(c<0||(c===0&&!lower.inclusive))return 'below';}
 if(upper){const c=compareRelease(version,upper.value,scheme);if(c>0||(c===0&&!upper.inclusive))return 'above';}
 return 'inside';
}
