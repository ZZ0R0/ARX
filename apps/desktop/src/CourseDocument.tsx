// Bounded Markdown subset; no raw HTML, scripts, live links or external images.
import type {ReactNode} from "react";
const blockStart=/^(#{1,6}\s|[-*] |\d+\. |```|> )/;
function inline(s:string):ReactNode[]{
 return s.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/g).map((part,i)=>part.startsWith("`")&&part.endsWith("`")&&part.length>2?<code key={i}>{part.slice(1,-1)}</code>:part.startsWith("**")&&part.endsWith("**")&&part.length>4?<strong key={i}>{part.slice(2,-2)}</strong>:part);
}
export function CourseDocument({source}:{source:string}){
 const blocks:ReactNode[]=[];const lines=source.replace(/\r\n/g,"\n").split("\n");
 let i=0;
 while(i<lines.length){const line=lines[i],key=i++;
   if(!line.trim())continue;
   if(line.startsWith("```")){const code:string[]=[];while(i<lines.length&&!lines[i].startsWith("```"))code.push(lines[i++]);if(i<lines.length)i++;blocks.push(<pre key={key} className="advice-command"><code>{code.join("\n")}</code></pre>);continue;}
   const heading=/^(#{1,6})\s+(.+)$/.exec(line);if(heading){blocks.push(<h4 key={key}>{inline(heading[2])}</h4>);continue;}
   if(/^[-*] /.test(line)){const items=[line.slice(2)];while(i<lines.length&&/^[-*] /.test(lines[i]))items.push(lines[i++].slice(2));blocks.push(<ul key={key}>{items.map((s,j)=><li key={j}>{inline(s)}</li>)}</ul>);continue;}
   if(/^\d+\. /.test(line)){const items=[line.replace(/^\d+\. /,"")];while(i<lines.length&&/^\d+\. /.test(lines[i]))items.push(lines[i++].replace(/^\d+\. /,""));blocks.push(<ol key={key}>{items.map((s,j)=><li key={j}>{inline(s)}</li>)}</ol>);continue;}
   if(line.startsWith("> ")){const items=[line.slice(2)];while(i<lines.length&&lines[i].startsWith("> "))items.push(lines[i++].slice(2));blocks.push(<blockquote key={key}>{inline(items.join(" "))}</blockquote>);continue;}
   const paragraph=[line];while(i<lines.length&&lines[i].trim()&&!blockStart.test(lines[i]))paragraph.push(lines[i++]);blocks.push(<p key={key}>{inline(paragraph.join(" "))}</p>);
 }
 return <div className="arx-course-document">{blocks}</div>;
}
