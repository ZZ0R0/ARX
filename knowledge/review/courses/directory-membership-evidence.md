# Review recorded directory membership

## Principle

Group membership is an identity relationship, distinct from effective permissions. Groups can be nested and policies may contain additional conditions.

## Why ARX suggests this review

An explicit identity-to-group membership relation is recorded on this machine. Verify its interpretation and source.

## Review procedure

1. Inspect the saved membership evidence and its timestamp.
2. Record group purpose and scope using approved documentation.
3. Keep membership separate from independently verified access decisions.

## Interpretation

- Direct membership alone does not prove access to a resource.
- A label shared with another system does not establish a common principal.

## Record in ARX

- Recorded relationship and source
- Group purpose and boundary
- Known limitations of the evidence

## Limits

Documentation and review of recorded observations only. No access, authorization or vulnerability is inferred.

## References

- https://www.rfc-editor.org/rfc/rfc4511
- HTB Academy Footprinting (topic reference, original ARX content; not official course material).
