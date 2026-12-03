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
