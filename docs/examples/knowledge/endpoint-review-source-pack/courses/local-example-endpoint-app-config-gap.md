# Review application configuration evidence gap

## Concept

An application inventory describes a declared association, whereas configuration evidence must identify the instance and layer it describes. Shared reverse proxies and host-wide settings can belong to a different application.

## Evidence review

- Document the application instance and exact service from the source; do not infer scope from an open port.
- Review approved instance-specific configuration records, preserving capture time and distinguishing file, effective settings and policy.
- Record a configuration fact on this endpoint only when the source explicitly supports that association; otherwise record the limitation.

## Worked example

A fictional service has a reviewed application record on tcp:443 (web) or tcp:445 (file service), but the only configuration record is host-wide. The evidence gap remains. A hypothesis on the exact service also leaves the gap unresolved. Adding an observed configuration record on that same service removes the gap from the current queue. Historical conclusions are retained. The fact may still be incomplete or incorrect: the follow-up configuration review checks the source and limitations.

## Interpretation

An unbound or other-endpoint configuration does not satisfy this review. A missing record says nothing about whether the application is configured securely.

## Record

- Explicit instance-specific configuration source or documented unknown
- Exact endpoint association and source revision
- Limitations of the recorded scope

## Limits

Documentary review only; no permission, vulnerability or access inference. No command.

This example duplicates a bundled review intentionally to demonstrate local pack authoring. Disable the pack after verifying the behavior.
