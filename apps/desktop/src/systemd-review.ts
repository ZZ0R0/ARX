import {readPolicy,reviewControls} from './policy-controls';
import type {Policy,Result} from './policy-controls';
export const MAX_UNIT_BYTES=32*1024;
export const UNIT_PROPERTIES={
 NoNewPrivileges:['yes','no'],PrivateTmp:['yes','no','disconnected'],PrivateDevices:['yes','no'],PrivateNetwork:['yes','no'],
 ProtectSystem:['yes','no','full','strict'],ProtectHome:['yes','no','read-only','tmpfs'],ProtectKernelTunables:['yes','no'],ProtectKernelModules:['yes','no'],ProtectKernelLogs:['yes','no'],ProtectControlGroups:['yes','no','private','strict'],RestrictSUIDSGID:['yes','no'],LockPersonality:['yes','no'],MemoryDenyWriteExecute:['yes','no'],RestrictRealtime:['yes','no'],DynamicUser:['yes','no']
} as const;
export type UnitSnapshot={unit:string;settings:Map<string,string>;unsupported:string[]};
export function validUnit(unit:string):boolean{return unit.length<=200&&/^[A-Za-z0-9][A-Za-z0-9_.@:-]*\.service$/.test(unit)&&!unit.endsWith('@.service');}
const property=(key:string):key is keyof typeof UNIT_PROPERTIES=>Object.prototype.hasOwnProperty.call(UNIT_PROPERTIES,key);
export function parseUnit(raw:string,expected?:string):UnitSnapshot{
 if(new TextEncoder().encode(raw).length>MAX_UNIT_BYTES)throw new Error('Unit snapshot exceeds 32 KiB.');
 const all=new Map<string,string>();
 for(const line of raw.replace(/\r\n/g,'\n').split('\n')){
  if(!line)continue;
  const match=/^([A-Za-z]+)=([A-Za-z0-9_.@:-]*)$/.exec(line);
  if(!match)throw new Error('Expected only the approved systemctl property lines.');
  const [,key,value]=match;
  if(key!=='Id'&&key!=='LoadState'&&!property(key))throw new Error('Unexpected property; do not provide full unit output.');
  if(all.has(key))throw new Error('Duplicate unit property.');
  all.set(key,value);
 }
 const unit=all.get('Id')??'';
 if(!validUnit(unit)||all.get('LoadState')!=='loaded')throw new Error('Expected one loaded service with a canonical unit ID.');
 if(expected!==undefined&&unit!==expected)throw new Error('Canonical unit ID differs from the requested name. Use the canonical name.');
 const settings=new Map<string,string>(),unsupported:string[]=[];
 for(const [key,value] of all){if(!property(key))continue;if((UNIT_PROPERTIES[key] as readonly string[]).includes(value))settings.set(key,value);else unsupported.push(key);}
 if(!settings.size)throw new Error('No supported security properties were present.');
 return {unit,settings,unsupported};
}
export function readUnitPolicy(raw:string):Policy{
 const policy=readPolicy(raw);
 if(policy.controls.some(c=>!property(c.key)||!['exact','one-of','present'].includes(c.test.op)))throw new Error('Unit policies must use approved property names with present, exact or one-of controls.');
 for(const c of policy.controls){const values=c.test.op==='exact'?[c.test.value]:c.test.op==='one-of'?c.test.values:[];if(property(c.key)&&values.some(v=>!(UNIT_PROPERTIES[c.key as keyof typeof UNIT_PROPERTIES] as readonly string[]).includes(v)))throw new Error('Unsupported approved value for a unit property.');}
 return policy;
}
export function evaluateUnit(policy:Policy,snapshot:UnitSnapshot):Result[]{return reviewControls(policy,snapshot.settings);}
