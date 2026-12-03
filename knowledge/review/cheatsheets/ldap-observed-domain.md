# Review LDAP directory data model — quick reference

## Capture

- Directory type and naming context
- Attribute visibility policy
- Provenance of directory observations
- Explicit resource relationship, or documented unknown

## Interpret

- A DN is an object identifier, not a credential.
- A DNS suffix does not prove a directory trust.
- A directory role does not establish local administrator access.

## Boundary

No directory queries or account enumeration are generated.

## Evidence checklist

- DNS name
- Directory naming context
- Source service
- Confirmed versus candidate relationship

## Example interpretation

A synthetic DNS record contains `lab.example.test`; an authorized directory export identifies `DC=lab,DC=example,DC=test`. Both records support a candidate relationship. The directory export explicitly associates the naming context with a service, so record that link; do not conclude that another server belongs to the domain from its hostname alone.
