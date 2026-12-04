/** Accept only a previously recorded OpenSSH SHA-256 fingerprint summary. No key material. */
export function summarizeSshFingerprint(raw:string):string[]{
 if(!raw.trim()||new TextEncoder().encode(raw).length>8192||raw.includes('\0'))throw new Error('Provide one public fingerprint summary up to 8 KiB.');
 const value=raw.trim();if(/[\r\n]/.test(value))throw new Error('Provide exactly one fingerprint line.');
 const m=/^(\d{1,5}) SHA256:([A-Za-z0-9+/]{42}[AEIMQUYcgkosw048])(?: [^\r\n\x00-\x1f\x7f]{1,2048})? \((RSA|DSA|ECDSA|ED25519|ED25519-SK|ECDSA-SK)\)$/.exec(value);
 if(!m||Number(m[1])<1||Number(m[1])>16384)throw new Error('Expected OpenSSH public fingerprint output: bits SHA256:base64 [comment] (algorithm). No private keys.');
 return [`SSH public key algorithm reported: ${m[3]}.`,`SSH public key length reported: ${Number(m[1])} bits.`,`SSH public key SHA-256 fingerprint reported: SHA256:${m[2]}.`,`Comment omitted; role, key ownership, trust and endpoint association require independent verification.`];
}
