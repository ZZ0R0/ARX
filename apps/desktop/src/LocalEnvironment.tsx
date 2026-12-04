import {useState} from "react";
import {invoke} from "@tauri-apps/api/core";
import {runtimeError} from "./runtime";
type Environment={schema_version:1;platform:string;architecture:string;tools:{name:string;purpose:string;present:boolean}[]};
export function LocalEnvironment(){
 const [data,setData]=useState<Environment|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const refresh=async()=>{if(busy)return;setBusy(true);setError("");try{const result=await invoke<Environment>("local_environment");if(result.schema_version!==1||!Array.isArray(result.tools))throw new Error("Unsupported environment contract");setData(result);}catch(e){setError(runtimeError(e));setData(null);}finally{setBusy(false);}};
 return <details className="home-recent"><summary>Local environment</summary><p className="subtle">Optional local tools. ARX can import existing files without them. The check reads executable metadata in absolute PATH directories, does not run tools, and does not determine versions or installation integrity.</p><button disabled={busy} onClick={()=>void refresh()}>{busy?"Checking…":data?"Refresh availability":"Check availability"}</button>{error&&<p role="alert" className="error">{error}</p>}{data&&<><p className="subtle">{data.platform} · {data.architecture} · {data.tools.filter(t=>t.present).length}/{data.tools.length} found</p>{data.tools.map(t=><div className="home-recent-row" key={t.name}><span><strong>{t.name}</strong><small>{t.purpose}</small></span><small>{t.present?"Found on PATH":"Not found"}</small></div>)}</>}</details>;
}
