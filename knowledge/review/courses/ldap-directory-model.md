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
