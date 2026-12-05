# Review local application dependency evidence — Quick reference

## Review checklist

- Read the dependency source and verify the direction and intended meaning.
- Document interface ownership, version and data classification from approved architecture records.
- Keep independently verified communication and authorization claims separate; record uncertainties.

## Record

- Dependency direction and source
- Interface owner and documented purpose
- Trust assumptions and unresolved boundaries

## Avoid false inference

- Dependency does not prove a live connection.
- Transitive dependency does not establish transitive authorization.
- A recorded dependency does not justify access to another application.

Keep relationship provenance, independent evidence and unresolved claims separate. No automatic finding or access inference.

## Application dependencies and evidence of deployment: decision checklist

- Dependency type and artifact identity
- Ecosystem, namespace, name and version
- Source and scope of each inventory
- Independent runtime or maintenance evidence

## Case reminder

No. Use the complete ecosystem and identity coordinates, separate source/build/runtime scopes, and retain the artifact identifier and collection method. In ARX, compare the inventories without treating unmatched names as identical, and classify ambiguous or missing declarations as unresolved. Record the dependency relationship only to the application or artifact supported by evidence.
