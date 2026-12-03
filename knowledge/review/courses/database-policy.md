# Database service exposure

## Principle

Network access, database authentication and SQL/object authorization are distinct controls. Database server identities may differ from host accounts. Product version and patch level need authoritative confirmation.

## Method

- Establish the intended service role from inventory.
- Review authorized configuration evidence for listener exposure and access policy.
- Record the actual role and permissions only when supported by a documented observation.

## Interpretation

- A listening database port does not establish database access.
- A service account is not necessarily a database administrator.
- A database role is not equivalent to an OS privilege.

## Limitations

Do not store connection secrets or execute queries against an unverified scope.

## References

- https://csrc.nist.gov/pubs/sp/800/115/final
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
