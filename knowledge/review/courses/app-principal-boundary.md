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

## Technical lesson: Application request processing and identity decisions

A typical application request passes through transport, routing, authentication, authorization, business logic and storage boundaries. Reverse proxies may terminate transport or supply identity-related metadata, but the application needs a trustworthy basis for using that metadata. Authentication establishes an identity in a context; authorization decides whether that identity may perform an action on a resource. Input validation constrains expected data shape and semantics and is not a substitute for authorization.

Application identifiers can be tenant-scoped or issued by different providers. A visible display name does not establish global uniqueness. A session can carry an authenticated context that is subject to expiry, policy changes and revocation. An authorization decision may depend on tenant, resource ownership, operation and the specific policy revision.

## Practice case (synthetic, offline)

A synthetic application diagram places a gateway in front of two tenant applications. A reviewed identity record names `reader` in tenant A. A policy document permits reading reports owned by A. An observation says a request to an A-owned report was allowed. No evidence identifies the authorization result for B-owned reports.

Questions: Does the allowed request demonstrate global read permission? Can a name collision identify the same principal? Is an input-validation statement evidence of object authorization?

## Worked correction

No. Bind the record to the issuing namespace, application, tenant, resource and operation. Compare the single allowed decision with the matching approved policy row. Keep B's authorization unknown; a request's validity and its authorization are separate. Attach the policy revision and observation timestamp to the investigation.

## Evidence checklist

- Identity issuer, tenant and principal identifier
- Request processing boundary and application
- Resource ownership and requested action
- Policy revision and observed decision
