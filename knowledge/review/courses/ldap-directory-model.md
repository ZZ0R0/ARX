# Review LDAP directory data model

## Principle

LDAP represents entries through distinguished names and attributes. A directory can expose different naming contexts; a directory server is not necessarily Active Directory. Transport encryption and directory access-control rules are separate protections.

## Method

- Record the directory product and documented naming context.
- Compare existing directory observations with owner-approved schema and access policy.
- Distinguish local accounts, directory principals and aliases; keep namespace uncertainty explicit.

## Interpretation

- A DN is an object identifier, not a credential.
- A DNS suffix does not prove a directory trust.
- A directory role does not establish local administrator access.

## Limitations

No directory queries or account enumeration are generated.

## Deep dive: Directory information tree and names

LDAP is a protocol for accessing directory entries. Distinguished names locate entries in a hierarchy, while attributes describe objects and their identifiers. Naming contexts describe directory partitions. A hostname, a DNS domain and a directory naming context are related concepts but not interchangeable.

## Worked example (synthetic)

A synthetic directory record names `dc=example,dc=test` as a naming context. A separate inventory contains an application hostname under that DNS domain. Record each as an individual fact; a verified association may be recorded without asserting ownership or authentication privileges.

## Interpretation and evidence quality

Do not treat directory visibility as authorization. An entry can exist without being enabled, and a group relationship does not alone establish effective rights in another service.

## References

- https://www.rfc-editor.org/rfc/rfc4511
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting

## Technical lesson: LDAP naming, schema and visibility

A directory information tree is composed of entries. A relative distinguished name identifies an entry relative to its parent; a DN identifies its position in that tree. An attribute has a schema-defined type and may be single-valued or multi-valued. Object classes define required and permitted attributes. Operational attributes describe server-managed state and can have different visibility from user attributes.

The naming context is a subtree served by a directory, not necessarily a domain that authenticates a user. An LDAP response is produced within a particular authentication context, search scope, server configuration and access policy. A missing attribute can mean absent, not requested, not visible, or not returned by the responding server. A referral identifies another service location, not a proof of ownership or authorization. TLS protects the connection subject to trust and identity verification; it does not grant permission to read an entry.

## Practice case (synthetic, offline)

An approved owner export for directory D identifies two naming contexts: `dc=example,dc=test` and `cn=config`. Entry `uid=reader,ou=people,dc=example,dc=test` has object class `person` and a surname attribute. A second export of the same entry omits its mail attribute. The second export does not identify its principal or requested attribute set. A separate inventory lists an LDAPS listener.

Questions: Does the omitted attribute establish a schema violation? Are the two naming contexts equivalent to two authentication realms? Does the listener establish certificate trust?

## Worked correction

No. First verify the schema, request and visibility conditions for each export; an omitted optional attribute is not a schema violation. The naming contexts are tree boundaries, not proof of realms. The listener establishes an inventory observation only; trust requires independent certificate validation. In ARX, retain both exports as separate evidence, associate the directory configuration to the exact endpoint when documented, and leave the attribute visibility claim unresolved.

## Evidence checklist

- Naming context and exact DN, including issuing directory
- Schema or attribute definition and whether the attribute is mandatory
- Source, timestamp, principal context and requested attributes
- TLS identity and trust evidence distinct from directory visibility
