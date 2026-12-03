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
