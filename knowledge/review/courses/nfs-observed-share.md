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

## References

- https://www.rfc-editor.org/rfc/rfc8881
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
