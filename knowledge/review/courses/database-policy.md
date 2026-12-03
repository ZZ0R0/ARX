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

## Architecture and distinctions

A database deployment combines several distinct layers: network listeners, transport encryption, authentication, role membership, object grants and auditing. A connection pool can hide individual application users behind one service role. Cluster replicas can present a different access model than the primary. Version banners are observations, not proof of patch status.

## Worked example — synthetic evidence

A synthetic database is registered on TCP 5432 with version 15. The organization provides a configuration record stating that a reporting role is read-only. This supports a documented role policy, not an observed successful connection or proof that every table is protected. The inventory version may refer to a proxy rather than the database itself.

## Recording the result in ARX

- Separate the listener, database instance and application role in the graph.
- Compare documented network audience with the observed service metadata.
- Record grants and access outcomes only from authorized evidence, preserving contradictory records.

## Evidence checklist

- Listener and product metadata
- Expected audience
- Role and object scope
- Evidence for patch status


## References

- https://csrc.nist.gov/pubs/sp/800/115/final
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
