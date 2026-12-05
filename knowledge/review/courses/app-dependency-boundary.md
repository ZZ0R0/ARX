# Review local application dependency evidence

## Principle

A dependency record describes an architectural relationship, not a confirmed communication path, transitive trust, permission or shared security boundary.

Dependencies can be synchronous, asynchronous, build-time or operational. A graph edge without this distinction can be misleading. A documented interface contract defines the intended behavior; actual runtime behavior requires separate observation. Ownership changes, deployment revisions and asynchronous queues can invalidate old assumptions. Distinguish the direction of information flow from the direction of dependency, and record the time and version of the architecture evidence.

## Why ARX suggests this review

An explicit local application-to-application dependency is recorded on a host with HTTP. Review the documented interface and ownership. The rule uses an explicitly recorded local relation and the existence of an open HTTP or HTTPS service on the same host. It does not associate the application with that endpoint.

## Review procedure

1. Read the dependency source and verify the direction and intended meaning.
2. Document interface ownership, version and data classification from approved architecture records.
3. Keep independently verified communication and authorization claims separate; record uncertainties.

## Worked documentary example

A synthetic diagram records that a reporting portal depends on a calculation service. This does not establish which process owns a listener, whether the service is currently reachable, or which operations the portal may request.

## Interpretation

- Dependency does not prove a live connection.
- Transitive dependency does not establish transitive authorization.
- A recorded dependency does not justify access to another application.

## Record in ARX

- Dependency direction and source
- Interface owner and documented purpose
- Trust assumptions and unresolved boundaries

## Limits

Review of explicitly recorded local relationships only. No access, vulnerability, route ownership or authorization inferred. No commands or automated actions.

## References

- https://csrc.nist.gov/pubs/sp/800/115/final (assessment methodology)
- HTB Academy path (topic reference only; original ARX material).
