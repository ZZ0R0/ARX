# Review NFS export and identity policy — quick reference

## Capture

- Export ownership
- Identity mapping policy
- Observed access evidence

## Interpret

- An export listing is not proof of access.
- Numeric identity values can have different meanings on different systems.

## Boundary

No mounting or filesystem operations are generated.

## NFS protocol versions and identity mapping: decision checklist

- Export path and server endpoint
- Protocol version and client audience
- Identity representation and documented mapping
- Export restrictions and filesystem decision

## Case reminder

No. Export restrictions and filesystem decisions are different controls and both need evidence. The numeric equality does not prove the identities correspond. Leave the version and mapping unresolved. In ARX, record the export as a resource, its configuration as a distinct fact, and any actual authorization result only with the client and operation context.
