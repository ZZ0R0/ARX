# Database service exposure — quick reference

## Capture

- Product and version
- Expected network audience
- Documented authentication and database role

## Interpret

- A listening database port does not establish database access.
- A service account is not necessarily a database administrator.
- A database role is not equivalent to an OS privilege.

## Boundary

Do not store connection secrets or execute queries against an unverified scope.

## Evidence checklist

- Listener and product metadata
- Expected audience
- Role and object scope
- Evidence for patch status

## Example interpretation

A synthetic database is registered on TCP 5432 with version 15. The organization provides a configuration record stating that a reporting role is read-only. This supports a documented role policy, not an observed successful connection or proof that every table is protected. The inventory version may refer to a proxy rather than the database itself.
