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

## Technical lesson: Database authorization and session context

Database systems may distinguish a server account, a database principal, role memberships, schema ownership and object-level privileges. The exact model is product-specific: some engines support role activation within a session; others have distinct ownership, delegation or explicit denial semantics. Database permissions are not operating-system permissions. Application accounts can have a narrower role than their human operators.

Authorization claims must specify the operation (for example reading a particular view rather than a table), resource and active session context. A view may expose only selected columns or rows. A grant record is configuration evidence; a recorded decision for one operation is stronger evidence for that operation, but cannot be generalized to all objects.

## Practice case (synthetic, offline)

An approved role export lists account service-report in role reader. An owner-approved matrix grants that role read access to view monthly_summary and no write access. A reviewed observation records successful reading of monthly_summary. No evidence identifies permissions on underlying tables or a second schema.

Questions: Is access to the underlying tables established? Does the role name prove least privilege? Does the successful view read establish access from another application?

## Worked correction

No. Record account, role, view and authorization decision as separate facts. Compare only the documented read decision against the policy row with matching resource and action. The scope of underlying table access and other application identities remains unknown. Preserve the product, database and session context, not the contents of the view.

## Evidence checklist

- Engine, database and principal namespace
- Active role or documented membership
- Schema/object and exact operation
- Policy source and recorded decision
