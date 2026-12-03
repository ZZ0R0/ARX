import type {Rule,Course} from "./advice-catalog";
export const REVIEW_PACK_REVISION = "2026-12-03.2";
// Original learning material: public standards and vendor documentation, not copied course content.
const htb = "https://academy.hackthebox.com/course/preview/footprinting";
function make(id:string,protocols:string[],title:string,reason:string,priority:number,concept:string,method:string[],interpretation:string[],expected:string[],source:string,limits:string):Rule {
 const course:Course={title,concept,method,interpretation,source,limits,htb};
 return {id,protocols,condition:"open",title,reason,priority,expected,course,mitre:[]};
}
const serviceReviews:readonly Rule[] = [
 make("smb-resource-boundary",["smb"],"Review SMB resource ownership","A recorded SMB endpoint warrants a resource and permissions baseline.",72,
 "SMB separates session identity, share-level permissions and filesystem permissions. The effective permissions on a resource depend on the actual principal and both layers of authorization. Signing protects message integrity; encryption protects content in transit. Neither changes the authorization decision.",
 ["Use the approved inventory to establish which shares are intended for this service.","Record the owner, permitted audience and documented signing/encryption requirements.","Compare existing permission evidence with the approved access matrix and preserve its source."],
 ["Share visibility is not evidence of file access.","Membership and effective permissions must be recorded separately.","An unknown policy remains unknown until independently supported."],
 ["Share ownership and intended audience","Transport protection baseline","Evidence-backed access decisions"],"https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-smb2/","No share access or authentication attempts are generated."),
 make("ldap-directory-model",["ldap","ldaps"],"Review LDAP directory data model","The endpoint has a directory-service fingerprint; its naming and access model need independent confirmation.",70,
 "LDAP represents entries through distinguished names and attributes. A directory can expose different naming contexts; a directory server is not necessarily Active Directory. Transport encryption and directory access-control rules are separate protections.",
 ["Record the directory product and documented naming context.","Compare existing directory observations with owner-approved schema and access policy.","Distinguish local accounts, directory principals and aliases; keep namespace uncertainty explicit."],
 ["A DN is an object identifier, not a credential.","A DNS suffix does not prove a directory trust.","A directory role does not establish local administrator access."],
 ["Directory type and naming context","Attribute visibility policy","Provenance of directory observations"],"https://www.rfc-editor.org/rfc/rfc4511","No directory queries or account enumeration are generated."),
 make("kerberos-trust-model",["kerberos"],"Review Kerberos realm and trust model","Kerberos is recorded; realm and service identity must be documented separately.",68,
 "Kerberos relies on a trusted key distribution center and time-sensitive tickets. A realm identifies an authentication administration boundary. Service principals name services, while authorization is decided by the resource that receives the authenticated identity.",
 ["Establish the documented realm and service ownership from the authorized inventory.","Review time synchronization and trust policy evidence.","Record the observed principal-to-resource relationship without inferring access from the realm name."],
 ["Authentication and authorization are distinct.","Identical account labels can refer to distinct realms.","Clock errors can affect authentication without implying a security defect."],
 ["Realm identity","Trust policy source","Observed service principal context"],"https://www.rfc-editor.org/rfc/rfc4120","No tickets, keys, password attempts or authentication operations are generated."),
 make("rdp-boundary",["rdp"],"Review remote desktop access policy","Remote desktop is present in the inventory; its intended audience and session boundaries require documentation.",67,
 "RDP exposes a remote graphical session. Authentication policy, session permissions, network reachability and local privileges are independent controls. Network Level Authentication is part of an authentication boundary, not a guarantee of application authorization.",
 ["Review the approved network and remote-access policy.","Record existing configuration evidence about authentication and permitted principals.","For an already documented session, distinguish session identity from the observed OS privileges."],
 ["An open RDP port does not indicate permitted login.","A session does not imply administrator access."],
 ["Intended audience","Authentication policy evidence","Session privilege boundary"],"https://learn.microsoft.com/en-us/openspecs/windows_protocols/","No login or remote session commands are generated."),
 make("winrm-boundary",["winrm"],"Review remote management policy","A Windows remote management endpoint is recorded.",67,
 "WS-Management defines a management messaging protocol. WinRM listeners, transport policy and endpoint authorization determine which management operations are available. An authenticated principal may still be constrained by the management endpoint configuration.",
 ["Review approved listener and transport configuration evidence.","Document the intended management audience and role restrictions.","Reconcile recorded session information with the management policy."],
 ["A listener is not proof of authorization.","Encrypted transport is not equivalent to unrestricted management."],
 ["Listener policy","Management role boundary","Supporting configuration evidence"],"https://learn.microsoft.com/en-us/windows/win32/winrm/portal","No remote management operations are generated."),
 make("mailbox-boundary",["imap","imaps","pop3","pop3s"],"Review mailbox transport and storage model","A mailbox-access protocol is recorded; it has distinct storage and synchronization semantics.",66,
 "IMAP maintains server-side mailbox state and supports synchronization; POP3 is primarily a retrieval protocol. TLS protects the connection, while authentication and mailbox ownership determine access. Mail delivery and mailbox retrieval are separate services.",
 ["Identify the recorded protocol and its intended client population.","Review existing TLS and retention configuration evidence.","Document mailbox namespace and the policy governing access to stored messages."],
 ["A mail address is not proof of a mailbox login.","A transport result cannot establish access to a message."],
 ["Protocol role","Transport and retention policy","Mailbox namespace provenance"],"https://www.rfc-editor.org/rfc/rfc9051","No mailbox access or credential guessing is generated."),
 make("nfs-boundary",["nfs"],"Review NFS export and identity policy","NFS is recorded; the resource boundary depends on export policy and identity mapping.",69,
 "NFS provides access to remote filesystem resources. Export configuration determines the intended clients and access rules. UID/GID mapping and authentication mechanisms determine how the server interprets identity; filesystem permissions remain a separate control.",
 ["Review the owner-approved export inventory and network audience.","Record the documented identity mapping and access policy.","Reconcile existing read/write permission observations with resource ownership."],
 ["An export listing is not proof of access.","Numeric identity values can have different meanings on different systems."],
 ["Export ownership","Identity mapping policy","Observed access evidence"],"https://www.rfc-editor.org/rfc/rfc8881","No mounting or filesystem operations are generated."),
 make("snmp-boundary",["snmp"],"Review SNMP management exposure","An SNMP endpoint is recorded; its management role and protection policy should be clarified.",65,
 "SNMP describes managed objects using identifiers in management information bases. Security properties vary by protocol version and configured security model. Read-only management and configuration changes have distinct risk and authorization requirements.",
 ["Identify the intended management system and approved network audience.","Review authoritative configuration evidence for protocol version and access mode.","Document any unsupported assumptions and retain the original inventory record."],
 ["The port does not establish protocol version.","A management object is not necessarily accessible or writable."],
 ["Version evidence","Management audience","Read/write policy"],"https://www.rfc-editor.org/rfc/rfc3411","No community-string guessing, management requests or writes are generated."),
 make("database-role-model",["mssql","mysql","postgresql","oracle"],"Review database role and object permissions","A relational database product is recorded; the principal and object authorization model warrants a separate review.",69,
 "Database engines distinguish instance authentication, database membership, role membership and object-level privileges. A principal that can connect may still have restricted access to schemas, tables and operations. Operating-system privileges are separate from database roles.",
 ["Identify the product and intended database application from approved inventory.","Review documented role and object permissions for the approved assessment context.","Record observed permissions and explicit unknowns without storing credentials."],
 ["Instance connection does not establish object access.","Database administrative roles do not necessarily imply host administrative privileges."],
 ["Database ownership","Principal and role model","Permission evidence"],"https://csrc.nist.gov/pubs/sp/800/115/final","No database connection, query or exploitation commands are generated."),
 make("redis-data-boundary",["redis"],"Review Redis data and network boundary","A Redis endpoint is recorded; its intended consumers and data sensitivity should be documented.",66,
 "Redis exposes a data service with its own access-control and transport settings. It is often deployed as an internal cache or application dependency. Network exposure, command authorization and persistence settings are distinct configuration dimensions.",
 ["Establish the intended application and network audience from inventory.","Review owner-provided configuration evidence for transport and access policy.","Document the sensitivity of the data and the expected persistence model."],
 ["A reachable endpoint does not imply data access.","Cache data can still be sensitive or persistent."],
 ["Application dependency","Network and access policy","Data classification"],"https://redis.io/docs/latest/operate/oss_and_stack/management/security/","No Redis commands, access attempts or configuration changes are generated."),
 make("ntp-role",["ntp"],"Review time synchronization boundary","NTP is recorded and may support time-dependent authentication or logging.",57,
 "NTP distributes time information across a hierarchy. Time synchronization affects event ordering, certificate validity and time-sensitive authentication. A time source and a client can both expose network endpoints; their roles are not inferred from port alone.",
 ["Review the approved time-source inventory and service role.","Compare the documented clock policy with existing synchronization evidence.","Record timestamp uncertainty in the evidence timeline when applicable."],
 ["An exposed time endpoint does not establish that it is an authoritative source.","Clock drift can cause inconsistent evidence timestamps."],
 ["Intended time source","Synchronization policy","Timestamp limitations"],"https://www.rfc-editor.org/rfc/rfc5905","No time-service requests or clock changes are generated."),
 make("container-management-boundary",["docker","kubernetes","kube-apiserver"],"Review container management boundary","A container-management service is explicitly recorded; administrative and workload boundaries need independent evidence.",72,
 "Container management services control workload lifecycle, while workloads expose their own application endpoints. Authentication, API authorization, resource isolation and host-level privileges are separate controls. A management endpoint alone establishes no effective permission.",
 ["Identify the management product and intended administrative audience.","Review approved authorization and workload isolation configuration evidence.","Record only observed roles, resources and permissions with their provenance."],
 ["An API endpoint does not establish access to workloads.","A workload identity is distinct from a host or cluster administrator."],
 ["Management role","Authorization policy","Workload ownership and isolation evidence"],"https://kubernetes.io/docs/concepts/security/","No management API requests or workload operations are generated."),
];

function contextual(id:string,base:string,kinds:string[],title:string,reason:string):Rule {
 const r=serviceReviews.find(x=>x.id===base);
 if(!r)throw new Error(`Unknown review ${base}`);
 return {...r,id,condition:"entity-observed",entityKinds:kinds,title,reason,priority:r.priority+8,
 expected:[...r.expected,"Explicit resource relationship, or documented unknown"]};
}
export const reviewPack:readonly Rule[] = [...serviceReviews,
 contextual("smb-observed-share","smb-resource-boundary",["share"],"Reconcile recorded share with its owner","A share observation and SMB endpoint coexist. Review the documented relationship, not assumed access."),
 contextual("nfs-observed-share","nfs-boundary",["share"],"Reconcile recorded NFS resource","A recorded resource may relate to this NFS service; its actual ownership remains to be established."),
 contextual("ldap-observed-domain","ldap-directory-model",["domain"],"Reconcile directory naming evidence","A domain observation is present; its relation to the recorded directory service needs independent evidence."),
 contextual("database-observed-application","database-role-model",["application"],"Reconcile application and database ownership","An application and database endpoint are recorded on this host. Document explicit dependency evidence or unknown."),
];
