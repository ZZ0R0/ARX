// Inspect capture framing only. Packet bytes and addresses are never decoded or retained.
export const MAX_CAPTURE_BYTES=16*1024*1024;
const MAX_RECORDS=250000, MAX_INTERFACES=256;
export type CaptureInterface={section:number;index:number;linkType:number;snapLength:number;packets:number;capturedBytes:number;originalBytes:number;truncated:number;timestampRegressions:number;untimed:number};
export type CaptureReviewResult={format:'pcap'|'pcapng';bytes:number;sections:number;interfaces:CaptureInterface[];unsupportedBlocks:number;packets:number;truncated:number;timestampRegressions:number;untimed:number};
const fail=(s:string):never=>{throw new Error(s);};
export function inspectCapture(bytes:ArrayBuffer):CaptureReviewResult{
 if(bytes.byteLength<4||bytes.byteLength>MAX_CAPTURE_BYTES)fail('Capture must be 4 bytes to 16 MiB');
 const d=new DataView(bytes),n=d.byteLength;
 let little=false,offset=0,sections=0,records=0,unsupportedBlocks=0;
 let current:CaptureInterface[]=[];const interfaces:CaptureInterface[]=[];const last=new Map<CaptureInterface,bigint>();
 const u16=(p:number)=>d.getUint16(p,little),u32=(p:number)=>d.getUint32(p,little);
 const need=(p:number,size:number)=>{if(p<0||size<0||p+size>n)fail('Truncated capture structure');};
 const addInterface=(linkType:number,snapLength:number)=>{if(interfaces.length>=MAX_INTERFACES)fail('Interface limit exceeded');const i={section:sections,index:current.length,linkType,snapLength,packets:0,capturedBytes:0,originalBytes:0,truncated:0,timestampRegressions:0,untimed:0};interfaces.push(i);current.push(i);return i;};
 const packet=(i:CaptureInterface,captured:number,original:number,timestamp:bigint|null)=>{
  if(captured>original||(i.snapLength!==0&&captured>i.snapLength))fail('Invalid packet lengths');
  i.packets++;i.capturedBytes+=captured;i.originalBytes+=original;if(captured<original)i.truncated++;
  if(timestamp===null)i.untimed++;else{const previous=last.get(i);if(previous!==undefined&&timestamp<previous)i.timestampRegressions++;last.set(i,timestamp);}
 };
 const magic=d.getUint32(0,false);
 let format:CaptureReviewResult['format'];
 if([0xa1b2c3d4,0xd4c3b2a1,0xa1b23c4d,0x4d3cb2a1].includes(magic)){
  format='pcap';little=magic===0xd4c3b2a1||magic===0x4d3cb2a1;const precision=magic===0xa1b23c4d||magic===0x4d3cb2a1?1000000000:1000000;
  need(0,24);if(u16(4)!==2||u16(6)!==4||u32(16)===0)fail('Unsupported classic PCAP header');
  sections=1;const i=addInterface(u32(20)&0xffff,u32(16));offset=24;
  while(offset<n){if(++records>MAX_RECORDS)fail('Record limit exceeded');need(offset,16);const sec=u32(offset),fraction=u32(offset+4),captured=u32(offset+8),original=u32(offset+12);if(fraction>=precision)fail('Invalid PCAP timestamp fraction');need(offset+16,captured);packet(i,captured,original,BigInt(sec)*BigInt(precision)+BigInt(fraction));offset+=16+captured;}
 }else if(magic===0x0a0d0d0a){
  format='pcapng';
  while(offset<n){
   if(++records>MAX_RECORDS)fail('Block limit exceeded');need(offset,12);const isSection=d.getUint32(offset,false)===0x0a0d0d0a;
   if(isSection){need(offset,28);const bom=d.getUint32(offset+8,false);if(bom!==0x1a2b3c4d&&bom!==0x4d3c2b1a)fail('Invalid PCAPNG byte-order magic');little=bom===0x4d3c2b1a;}
   if(!isSection&&!sections)fail('Missing section header');
   const type=u32(offset),length=u32(offset+4);if(length<12||length%4!==0)fail('Invalid PCAPNG block length');need(offset,length);if(u32(offset+length-4)!==length)fail('Inconsistent PCAPNG block lengths');
   const end=offset+length-4;
   if(isSection){if(length<28||u16(offset+12)!==1||u16(offset+14)!==0)fail('Unsupported PCAPNG section version');sections++;current=[];}
   else if(type===1){if(length<20)fail('Truncated interface descriptor');addInterface(u16(offset+8),u32(offset+12));}
   else if(type===6){if(length<32)fail('Truncated enhanced packet block');const i=current[u32(offset+8)];if(!i)fail('Unknown capture interface');const captured=u32(offset+20),original=u32(offset+24);if(offset+28+Math.ceil(captured/4)*4>end)fail('Truncated packet data');packet(i,captured,original,(BigInt(u32(offset+12))<<32n)|BigInt(u32(offset+16)));}
   else if(type===3){if(length<16||!current[0])fail('Invalid simple packet block');const i=current[0],original=u32(offset+8),captured=i.snapLength===0?original:Math.min(original,i.snapLength);if(offset+12+Math.ceil(captured/4)*4!==end)fail('Invalid simple packet size');packet(i,captured,original,null);}
   else {unsupportedBlocks++;}
   offset+=length;
  }
 }else return fail('Unsupported capture magic; select classic PCAP or PCAPNG');
 if(!interfaces.length)fail('No capture interface declared');
 return {format,bytes:n,sections,interfaces,unsupportedBlocks,packets:interfaces.reduce((a,i)=>a+i.packets,0),truncated:interfaces.reduce((a,i)=>a+i.truncated,0),timestampRegressions:interfaces.reduce((a,i)=>a+i.timestampRegressions,0),untimed:interfaces.reduce((a,i)=>a+i.untimed,0)};
}
export function captureSummary(result:CaptureReviewResult,digest:string,context:string):string{
 if(!/^[a-f0-9]{64}$/.test(digest)||!context.trim()||context.length>1024)fail('Provide source digest and review context');
 return JSON.stringify({schema_version:1,kind:'capture-framing-review',source_sha256:digest,context:context.trim(),result,limitations:'Recognized packet blocks only. Unknown blocks and options not interpreted. No packet payload, address, protocol, packet loss or security conclusion.'},null,2);
}
