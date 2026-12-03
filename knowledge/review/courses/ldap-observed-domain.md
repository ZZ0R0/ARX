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

## Architecture and distinctions

LDAP uses distinguished names (DNs) to identify entries. Naming contexts establish parts of a directory tree; a DNS domain and an LDAP naming context may be related, but the mapping must be supported by evidence. Directory attributes can represent an organizational unit, group or principal. Different forests or independent directories may share similar human-readable labels.

## Worked example — synthetic evidence

A synthetic DNS record contains `lab.example.test`; an authorized directory export identifies `DC=lab,DC=example,DC=test`. Both records support a candidate relationship. The directory export explicitly associates the naming context with a service, so record that link; do not conclude that another server belongs to the domain from its hostname alone.

## Recording the result in ARX

- Preserve the exact DNS label and naming context as distinct values.
- Associate the directory metadata with the service that supplied it.
- Keep competing naming contexts visible and avoid resolving conflicts by string similarity alone.

## Evidence checklist

- DNS name
- Directory naming context
- Source service
- Confirmed versus candidate relationship


## References

- https://www.rfc-editor.org/rfc/rfc4511
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
