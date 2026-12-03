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

## References

- https://www.rfc-editor.org/rfc/rfc4511
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
