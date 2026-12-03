// Intentionally small Markdown subset; never interprets raw HTML, scripts or external images.
import type {ReactNode} from "react";
export function CourseDocument({source}:{source:string}){
 const blocks:ReactNode[]=[];const lines=source.replace(/\r\n/g,"\n").split("\n");
 let i=0;
 while(i<lines.length){const line=lines[i],key=i++;
   if(!line.trim())continue;
   if(line.startsWith("```")){const code:string[]=[];while(i<lines.length&&!lines[i].startsWith("```"))code.push(lines[i++]);if(i<lines.length)i++;blocks.push(<pre key={key} className="advice-command"><code>{code.join("\n")}</code></pre>);continue;}
   const heading=/^(#{1,6})\s+(.+)$/.exec(line);if(heading){blocks.push(<h4 key={key}>{heading[2]}</h4>);continue;}
   if(/^[-*] /.test(line)){const items=[line.slice(2)];while(i<lines.length&&/^[-*] /.test(lines[i]))items.push(lines[i++].slice(2));blocks.push(<ul key={key}>{items.map((s,j)=><li key={j}>{s}</li>)}</ul>);continue;}
   const paragraph=[line];while(i<lines.length&&lines[i].trim()&&!/^(#{1,6}\s|[-*] |```)/.test(lines[i]))paragraph.push(lines[i++]);blocks.push(<p key={key}>{paragraph.join(" ")}</p>);
 }
 return <div className="arx-course-document">{blocks}</div>;
}
