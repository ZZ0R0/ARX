# Review application principal provenance

## Principle

An identity observed in an application is not necessarily authenticated, active, or entitled to a resource. Identity providers, application-local accounts, service identities and display labels are distinct.

A principal identifier should be interpreted inside its issuing namespace. Two applications can reuse the same human-readable label without sharing an account. A session binds an authentication context to a point in time; authorization is a separate decision for an action on a resource. Capture the policy version, context and observation source rather than recording credentials. An application can also delegate authentication to a separate identity provider while retaining its own authorization policy.

## Why ARX suggests this review

An explicit local identity-to-application observation is recorded on a host with an HTTP service. Review its provenance and identity boundary. The rule uses an explicitly recorded local relation and the existence of an open HTTP or HTTPS service on the same host. It does not associate the application with that endpoint.

## Review procedure

1. Read the source of the recorded relationship and confirm the application and namespace.
2. Separate the identity label, authentication evidence, session context and access decision.
3. Record the application owner and independently documented policy; leave unverified claims unresolved.

## Worked documentary example

A synthetic architecture record lists a reporting service identity under the portal application. The evidence supports only the recorded identity relationship. The identity provider, session validity and authorization to export reports remain separate review questions.

## Interpretation

- A display label does not establish a unique principal.
- A valid session is not proof of permission to every application resource.
- Co-location with an HTTP listener does not identify a route or application binding.

## Record in ARX

- Principal source and namespace
- Application identity boundary
- Independent authentication and authorization evidence or unknown

## Limits

Review of explicitly recorded local relationships only. No access, vulnerability, route ownership or authorization inferred. No commands or automated actions.

## References

- https://csrc.nist.gov/pubs/sp/800/115/final (assessment methodology)
- HTB Academy path (topic reference only; original ARX material).
