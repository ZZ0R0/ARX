# Review application configuration evidence gap

- Document the application instance and exact service from the source; do not infer scope from an open port.
- Review approved instance-specific configuration records, preserving capture time and distinguishing file, effective settings and policy.
- Record a configuration fact on this endpoint only when the source explicitly supports that association; otherwise record the limitation.

An unbound or other-endpoint configuration does not satisfy this review. A missing record says nothing about whether the application is configured securely.

Required outcome: Explicit instance-specific configuration source or documented unknown.

This example duplicates a bundled review intentionally to demonstrate local pack authoring. Disable the pack after verifying the behavior.
