// Native registry wire types; evaluation and document loading are implemented in Rust.
export type CommandKind = "http-head" | "smtp-starttls" | "smtp-tls" | "dns-soa" | "ldap-tls" | "implicit-tls";
export type Course = { title:string; concept:string; method:string[]; interpretation:string[]; limits:string; source:string; htb:string };
export type Rule = {
 id:string; protocols:readonly string[]; condition:"open"|"missing-fingerprint"|"identity-observed"|"entity-observed"; entityKinds?:readonly string[]; allPresent?:readonly string[]; anyMissing?:readonly string[]; allEntityKinds?:readonly string[]; anyMissingEntityKinds?:readonly string[]; endpointEntityKinds?:readonly string[]; endpointMissingEntityKinds?:readonly string[]; multipleDomainLabels?:true; metadataEvidence?:"http"|"certificate"|"dns-soa"|"ssh-fingerprint"; metadataIncomplete?:"http"|"certificate"|"dns-soa"|"ssh-fingerprint"; metadataMissing?:"http"|"certificate"|"dns-soa"|"ssh-fingerprint"; relation?:{kind:string;sourceKind:string;targetKind:string}; priority:number;
 title:string; reason:string; expected:string[]; command?:CommandKind; course:Course; mitre:string[];
};
export type VersionedRule=Rule & {revision:string};
