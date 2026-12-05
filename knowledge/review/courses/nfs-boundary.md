# Review NFS export and identity policy

## Principle

NFS provides access to remote filesystem resources. Export configuration determines the intended clients and access rules. UID/GID mapping and authentication mechanisms determine how the server interprets identity; filesystem permissions remain a separate control.

## Method

- Review the owner-approved export inventory and network audience.
- Record the documented identity mapping and access policy.
- Reconcile existing read/write permission observations with resource ownership.

## Interpretation

- An export listing is not proof of access.
- Numeric identity values can have different meanings on different systems.

## Limitations

No mounting or filesystem operations are generated.

## Deep dive: Exports and identity mapping

NFS exports describe server-side resources and access policy; actual authorization depends on protocol version, client identity, authentication, server configuration and filesystem permissions. Numeric identities can be mapped differently between systems.

## Worked example (synthetic)

A synthetic export inventory lists `/projects` with a documented client group. Record the resource, its server and the declared policy separately. A local username with the same spelling on two machines is not proof of a shared numeric identity.

## Interpretation and evidence quality

A documented export is not proof of effective access from another client. Keep client context, policy source and time of observation attached to any permission claim.

## References

- https://www.rfc-editor.org/rfc/rfc8881
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting

## Technical lesson: NFS protocol versions and identity mapping

NFS provides access to exported filesystem resources. NFSv3 and NFSv4 differ in state handling and naming conventions. An export declaration identifies a server-side path or namespace and a permitted client policy, while the filesystem still enforces object permissions. Client identity can be represented by numeric IDs or authenticated principals depending on configuration. Numeric UID 1000 on two machines need not identify the same person.

Export options can restrict write operations or map identities. The meaning of a listed option must be interpreted in the server's actual configuration and protocol context. Client-side mount options cannot by themselves establish server-side authorization. An observed operation should always include server, export, client/principal and requested action.

## Practice case (synthetic, offline)

An owner-approved record says `/team` is exported read-only to a defined client group. A separate filesystem policy allows UID 1050 to write files locally. A client inventory lists a user named alex with UID 1050, but no identity-mapping evidence. The export source does not identify the protocol version.

Questions: Does the local filesystem write permission establish remote write permission? Is the matching UID a verified identity mapping? Can NFSv4 naming semantics be assumed?

## Worked correction

No. Export restrictions and filesystem decisions are different controls and both need evidence. The numeric equality does not prove the identities correspond. Leave the version and mapping unresolved. In ARX, record the export as a resource, its configuration as a distinct fact, and any actual authorization result only with the client and operation context.

## Evidence checklist

- Export path and server endpoint
- Protocol version and client audience
- Identity representation and documented mapping
- Export restrictions and filesystem decision
