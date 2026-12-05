# Complete NFS resource policy documentation

## Principle

NFS exports define resource visibility and policy; identity mapping and filesystem authorization remain separate.

## Why ARX suggests this review

A share is recorded but configuration evidence has not been recorded on this machine.

## Review procedure

1. Review recorded resource documentation and owner-supplied export policy.
2. Record relevant configuration provenance when available.
3. Keep unknown policy distinct from verified misconfiguration.

## Interpretation

- A resource name alone does not establish export options.
- No recorded configuration is an evidence gap, not a finding.

## Record in ARX

- Export ownership
- Documented configuration or unknown
- Observed permission evidence separately recorded

## Limits

Documentation and review of recorded observations only. No access, authorization or vulnerability is inferred.

## References

- https://www.rfc-editor.org/rfc/rfc8881
- HTB Academy Footprinting (topic reference, original ARX content; not official course material).

Scope: an observation explicitly linked to another endpoint does not resolve this evidence gap. Host-wide observations provide context only.
