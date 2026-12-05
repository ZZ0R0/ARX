# Review application principal provenance — Quick reference

## Review checklist

- Read the source of the recorded relationship and confirm the application and namespace.
- Separate the identity label, authentication evidence, session context and access decision.
- Record the application owner and independently documented policy; leave unverified claims unresolved.

## Record

- Principal source and namespace
- Application identity boundary
- Independent authentication and authorization evidence or unknown

## Avoid false inference

- A display label does not establish a unique principal.
- A valid session is not proof of permission to every application resource.
- Co-location with an HTTP listener does not identify a route or application binding.

Keep relationship provenance, independent evidence and unresolved claims separate. No automatic finding or access inference.

## Application request processing and identity decisions: decision checklist

- Identity issuer, tenant and principal identifier
- Request processing boundary and application
- Resource ownership and requested action
- Policy revision and observed decision

## Case reminder

No. Bind the record to the issuing namespace, application, tenant, resource and operation. Compare the single allowed decision with the matching approved policy row. Keep B's authorization unknown; a request's validity and its authorization are separate. Attach the policy revision and observation timestamp to the investigation.
