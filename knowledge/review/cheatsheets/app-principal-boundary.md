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
