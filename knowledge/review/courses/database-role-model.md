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

## Deep dive: Database identity and effective permissions

A database service, server login, database user, role, schema and object are distinct concepts. Names can be scoped differently across products. Effective permissions may depend on role membership, ownership, explicit grants, denial rules and session context.

## Worked example (synthetic)

A synthetic report lists an application service account and a database role called reader. Record the account and role separately and associate them only when evidence documents the membership. Keep object-level permissions unknown if they were not recorded.

## Interpretation and evidence quality

Do not infer data access from a login name, product or port. Store only necessary permission evidence and omit sensitive query results from general-purpose reports.

## References

- https://csrc.nist.gov/pubs/sp/800/115/final
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
