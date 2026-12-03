# Review application configuration evidence

## Principle

An HTTP listener, reverse proxy and application can belong to distinct configuration layers. A configuration value cannot be attributed to an application solely because both occur on one host.

## Why ARX suggests this review

An application and a configuration observation coexist on a machine exposing HTTP. Their relationship remains to be documented.

## Review procedure

1. Identify the configuration layer from recorded documentation.
2. Compare the setting to the intended baseline and record the affected resource.
3. Preserve the distinction between an observed setting and its demonstrated impact.

## Interpretation

- Co-location does not establish a dependency.
- A proxy header is not proof of backend configuration.

## Record in ARX

- Configuration ownership
- Baseline and observed difference
- Provenance and affected component

## Limits

Documentation and review of recorded observations only. No access, authorization or vulnerability is inferred.

## References

- https://www.rfc-editor.org/rfc/rfc9110
- HTB Academy Footprinting (topic reference, original ARX content; not official course material).
