# Review LDAP directory data model — quick reference

## Capture

- Directory type and naming context
- Attribute visibility policy
- Provenance of directory observations

## Interpret

- A DN is an object identifier, not a credential.
- A DNS suffix does not prove a directory trust.
- A directory role does not establish local administrator access.

## Boundary

No directory queries or account enumeration are generated.

## LDAP naming, schema and visibility: decision checklist

- Naming context and exact DN, including issuing directory
- Schema or attribute definition and whether the attribute is mandatory
- Source, timestamp, principal context and requested attributes
- TLS identity and trust evidence distinct from directory visibility

## Case reminder

No. First verify the schema, request and visibility conditions for each export; an omitted optional attribute is not a schema violation. The naming contexts are tree boundaries, not proof of realms. The listener establishes an inventory observation only; trust requires independent certificate validation. In ARX, retain both exports as separate evidence, associate the directory configuration to the exact endpoint when documented, and leave the attribute visibility claim unresolved.
