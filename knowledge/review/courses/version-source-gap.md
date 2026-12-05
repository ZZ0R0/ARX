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

## Package versions and upstream releases

Debian package versions have the form `[epoch:]upstream_version[-debian_revision]`. The epoch is compared numerically before the remaining parts, and an omitted epoch means zero. Within the upstream version and revision, runs of digits are compared numerically without integer conversion. Tilde sorts before the end of a component, which makes it useful for prereleases and backports. An omitted revision compares like revision zero. These rules do not apply to arbitrary vendor firmware or Semantic Versioning.

Examples using fictional package releases:

| Earlier in Debian order | Later in Debian order | Explanation |
| --- | --- | --- |
| `2.0~rc1` | `2.0` | Tilde sorts before the end |
| `2.0-1~bpo12+1` | `2.0-1` | Backport suffix sorts earlier |
| `2.0-1` | `2.0-1+deb13u1` | Distinct distribution revisions |
| `9.0-1` | `1:1.0-1` | Epoch takes precedence |

A newer Debian package revision is not necessarily a newer upstream release. A security fix may have been backported without changing the upstream portion. Use the actual distribution, package name, architecture, recorded source and authoritative security notice to interpret the version. Never replace a service observation with a package declaration unless the relationship between the running service and that package has been established.

## Offline diagnostic

The release-order helper is available in this review. Select the comparison convention, supply independently reviewed release strings and their bounds, and confirm the convention. The result is only arithmetic on those supplied strings. It is not a vulnerability or patch-state verdict.

## Record in ARX

- Source or explicit unknown
- Observation date
- Version confidence

## Limits

Documentation and review of recorded observations only. No access, authorization or vulnerability is inferred.

## References

- https://csrc.nist.gov/pubs/sp/800/115/final
- HTB Academy Footprinting (topic reference, original ARX content; not official course material).
