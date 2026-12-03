# Recover missing fingerprint provenance

## Principle

A software version is a claim supported by a particular observation. Proxies, package backports and vendor customizations can complicate interpretation.

## Why ARX suggests this review

A product and version are recorded without a known source field. The recorded values need provenance before being treated as reliable.

## Review procedure

1. Locate the original recorded source, such as a package inventory or service observation.
2. Update metadata only when the source supports it.
3. Do not label a version as affected without an authoritative advisory and applicable context.

## Interpretation

- An unknown source reduces confidence, not necessarily accuracy.
- Version strings alone do not prove vulnerability.

## Record in ARX

- Source or explicit unknown
- Observation date
- Version confidence

## Limits

Documentation and review of recorded observations only. No access, authorization or vulnerability is inferred.

## References

- https://csrc.nist.gov/pubs/sp/800/115/final
- HTB Academy Footprinting (topic reference, original ARX content; not official course material).
