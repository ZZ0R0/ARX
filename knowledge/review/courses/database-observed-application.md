# Review database role and object permissions

## Principle

Database engines distinguish instance authentication, database membership, role membership and object-level privileges. A principal that can connect may still have restricted access to schemas, tables and operations. Operating-system privileges are separate from database roles.

## Method

- Identify the product and intended database application from approved inventory.
- Review documented role and object permissions for the approved assessment context.
- Record observed permissions and explicit unknowns without storing credentials.

## Interpretation

- Instance connection does not establish object access.
- Database administrative roles do not necessarily imply host administrative privileges.

## Limitations

No database connection, query or exploitation commands are generated.

## References

- https://csrc.nist.gov/pubs/sp/800/115/final
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
