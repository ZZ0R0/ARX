# Compare SSH configuration with the approved baseline

## Principle

SSH transport, server authentication and user authentication are different layers. Configuration may vary between instances.

## Why ARX suggests this review

A configuration observation exists on a machine exposing SSH. Review the provenance and intended policy.

## Review procedure

1. Determine which service instance the recorded setting describes.
2. Compare it to the owner-approved baseline.
3. Document uncertainty when the observation cannot be attributed to the endpoint.

## Interpretation

- A recorded configuration value may be stale.
- Transport encryption does not prove compliant account policy.

## Record in ARX

- Setting and documented source
- Applicable instance and baseline
- Confirmed difference or unknown

## Limits

Documentation and review of recorded observations only. No access, authorization or vulnerability is inferred.

## References

- https://www.rfc-editor.org/rfc/rfc4251
- HTB Academy Footprinting (topic reference, original ARX content; not official course material).
