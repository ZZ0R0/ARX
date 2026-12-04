import {summarizeHttpResponse} from './http-observation';
import {summarizeCertificate} from './certificate-observation';
export type MetadataFormat='http'|'certificate';
export function summarizeMetadata(format:MetadataFormat,raw:string):string[]{
 switch(format){case 'http':return summarizeHttpResponse(raw);case 'certificate':return summarizeCertificate(raw);default:throw new Error('Unsupported metadata format');}
}
/** Stable host-scoped label including endpoint; different values require native conflict review.
 * These are descriptive evidence records, not inferred configuration or access facts. */
export function metadataFactTsv(format:MetadataFormat,endpoint:string,raw:string):string {
 if(!/^(tcp|udp|sctp):[0-9]{1,5}$/.test(endpoint)||Number(endpoint.split(':')[1])<1||Number(endpoint.split(':')[1])>65535)throw new Error('Select a recorded service endpoint.');
 const title=format==='http'?'HTTP response metadata':'Certificate metadata';
 const notes=summarizeMetadata(format,raw).join(' ');
 if(/[\t\r\n\0]/.test(notes)||new TextEncoder().encode(notes).length>2048)throw new Error('Metadata summary exceeds fact field limits.');
 return ['other',`${title} (${endpoint})`,'observed',notes].join('\t');
}
