/** Debian policy release precedence for explicit documentary comparisons. */
function digits(a:string,b:string):number{
 const x=a.replace(/^0+/,''),y=b.replace(/^0+/,'');
 return x.length!==y.length?Math.sign(x.length-y.length):x===y?0:x<y?-1:1;
}
function parts(raw:string):[string,string,string]{
 const value=raw.trim();if(value.length>256||!value)throw new Error('Invalid or oversized Debian version.');
 const colon=value.indexOf(':');const epoch=colon<0?'0':value.slice(0,colon);const rest=colon<0?value:value.slice(colon+1);
 const dash=rest.lastIndexOf('-');const upstream=dash<0?rest:rest.slice(0,dash),revision=dash<0?'0':rest.slice(dash+1);
 if(!/^\d+$/.test(epoch)||!/^\d[0-9A-Za-z.+:~\-]*$/.test(upstream)||!/^[0-9A-Za-z.+~]+$/.test(revision)||colon<0&&upstream.includes(':'))throw new Error('Use a valid Debian epoch:upstream-revision string.');
 // dpkg accepts a signed-int epoch at most. Reject larger values conservatively.
 if(digits(epoch,'2147483647')>0)throw new Error('Debian epoch out of supported range.');
 return [epoch,upstream,revision];
}
const digit=(c:string):boolean=>c!==''&&c>='0'&&c<='9';
function weight(c:string):number{
 if(c==='~')return -1;if(!c||digit(c))return 0;
 return /^[A-Za-z]$/.test(c)?c.charCodeAt(0):c.charCodeAt(0)+256;
}
function segment(a:string,b:string):number{
 let i=0,j=0;
 while(i<a.length||j<b.length){
  while((i<a.length&&!digit(a[i]))||(j<b.length&&!digit(b[j]))){
   const x=a[i]??'',y=b[j]??'',d=weight(x)-weight(y);if(d)return Math.sign(d);
   if(x&&!digit(x))i++;if(y&&!digit(y))j++;
  }
  const startI=i,startJ=j;while(i<a.length&&digit(a[i]))i++;while(j<b.length&&digit(b[j]))j++;
  const n=digits(a.slice(startI,i),b.slice(startJ,j));if(n)return n;
 }
 return 0;
}
export function compareDebian(a:string,b:string):number{
 const x=parts(a),y=parts(b);return digits(x[0],y[0])||segment(x[1],y[1])||segment(x[2],y[2]);
}
