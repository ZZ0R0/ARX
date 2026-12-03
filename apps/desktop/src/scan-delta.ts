import type {Service} from "./workbench";
export type ScanService=Omit<Service,"host_id"|"source">;
export const fingerprintFields=["name","product","version","state"] as const;
export type Delta={kind:"new"|"changed"|"unchanged"|"skipped";changes:{field:typeof fingerprintFields[number];previous:string;incoming:string}[]};
// Compare against the current recorded snapshot, not against an inferred network state.
export function compareScanService(incoming:ScanService,previous:Service|undefined,matched:boolean):Delta{
 if(!matched)return {kind:"skipped",changes:[]};
 if(!previous)return {kind:"new",changes:[]};
 const changes=fingerprintFields.filter(k=>previous[k]!==incoming[k]).map(k=>({field:k,previous:previous[k],incoming:incoming[k]}));
 return {kind:changes.length?"changed":"unchanged",changes};
}
export function endpointKey(hostId:string,transport:string,port:number):string{return JSON.stringify([hostId,transport,port]);}
