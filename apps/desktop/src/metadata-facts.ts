import {summarizeHttpResponse} from './http-observation';
import {summarizeCertificate} from './certificate-observation';
import {summarizeDnsSoa} from './dns-observation';
import {summarizeSshFingerprint} from './ssh-observation';
export type MetadataFormat='http'|'certificate'|'dns-soa'|'ssh-fingerprint';
type Adapter={title:string;factLabel:string;limit:number;example:string;parse:(raw:string)=>string[]};
export const metadataAdapters:Readonly<Record<MetadataFormat,Adapter>>={
 http:{title:'HTTP response headers',factLabel:'HTTP response metadata',limit:65536,example:'HTTP/1.1 200 OK\nContent-Type: text/plain; charset=utf-8\nContent-Length: 12\nCache-Control: no-store\n\n',parse:summarizeHttpResponse},
 certificate:{title:'Certificate dates and SHA-256 fingerprint',factLabel:'Certificate metadata',limit:8192,example:'notBefore=Dec  1 00:00:00 2026 GMT\nnotAfter=Mar  1 00:00:00 2027 GMT\nSHA256 Fingerprint='+Array(32).fill('AB').join(':')+'\n',parse:summarizeCertificate},
 'dns-soa':{title:'DNS SOA answer or single dig response',factLabel:'DNS SOA metadata',limit:8192,example:';; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 1234\n;; flags: qr aa; QUERY: 1, ANSWER: 1, AUTHORITY: 0, ADDITIONAL: 0\n\n;; ANSWER SECTION:\nexample.test. 3600 IN SOA ns.example.test. admin.example.test. 2026120401 3600 600 86400 300',parse:summarizeDnsSoa},
 'ssh-fingerprint':{title:'SSH public key fingerprint summary',factLabel:'SSH public key metadata',limit:8192,example:'256 SHA256:'+ 'A'.repeat(43)+' synthetic-public-key (ED25519)',parse:summarizeSshFingerprint},
};
export function summarizeMetadata(format:MetadataFormat,raw:string):string[]{
 if(!Object.prototype.hasOwnProperty.call(metadataAdapters,format))throw new Error('Unsupported metadata format');
 return metadataAdapters[format].parse(raw);
}
export function metadataFactTsv(format:MetadataFormat,endpoint:string,raw:string):string {
 if(!/^(tcp|udp|sctp):[0-9]{1,5}$/.test(endpoint)||Number(endpoint.split(':')[1])<1||Number(endpoint.split(':')[1])>65535)throw new Error('Select a recorded service endpoint.');
 const notes=summarizeMetadata(format,raw).join(' ');
 if(/[\t\r\n\0]/.test(notes)||new TextEncoder().encode(notes).length>2048)throw new Error('Metadata summary exceeds fact field limits.');
 return ['other',`${metadataAdapters[format].factLabel} (${endpoint})`,'observed',notes].join('\t');
}
