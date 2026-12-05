# Complete the application inventory

## Principle

A web server product is not an application identity. One listener may front multiple applications with different owners.

## Why ARX suggests this review

The product and version are recorded but no application entity is observed on this machine.

## Review procedure

1. Review existing architectural documentation.
2. Record known application names and ownership only where supported.
3. Keep unresolved application boundaries explicit.

## Interpretation

- A product banner alone does not identify a business application.
- No observation does not imply absence.

## Record in ARX

- Application or documented unknown
- Source and boundary

## Limits

Documentation and review of recorded observations only. No access, authorization or vulnerability is inferred.

## References

- https://www.rfc-editor.org/rfc/rfc9110
- HTB Academy Footprinting (topic reference, original ARX content; not official course material).

Scope: an observation explicitly linked to another endpoint does not resolve this evidence gap. Host-wide observations provide context only.
