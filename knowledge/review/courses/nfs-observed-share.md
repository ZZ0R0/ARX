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

## Architecture and distinctions

NFS exports are server-defined resource boundaries. A client mount point and server export path are different identifiers. NFS versions have different state and identity models; UID/GID mappings, ACLs and server export policy all affect the effective permission. The existence of an export does not prove that a particular client has access.

## Worked example — synthetic evidence

A synthetic storage host has a documented export `/exports/reports`. An authorized configuration record identifies the intended client group. Record the export and group separately, and link them with a policy relation. Unless a permission outcome was independently recorded, the effective access remains unknown.

## Recording the result in ARX

- Identify the server and exact exported resource from the evidence.
- Separate the declared client audience from observed access.
- Record identity mapping and permission scope only when supported by a configuration or observation.

## Evidence checklist

- Server export path
- Client audience
- Identity mapping
- Effective permission evidence


## References

- https://www.rfc-editor.org/rfc/rfc8881
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
