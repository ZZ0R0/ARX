# Certificate evidence completeness

Both validity bounds and a SHA-256 fingerprint are needed for the documentary comparison of a single certificate. A date alone cannot identify the certificate or establish its validity interval.

## Certificate identity and time
X.509 validity is an interval from notBefore through notAfter, inclusive. Comparing a single end date with the clock does not show whether the interval has begun. In a review of a historical capture, use an explicit UTC instant rather than the current clock. An inverted interval is invalid input.

A SHA-256 fingerprint is the digest of one certificate’s encoded bytes. Two certificates may contain the same public key while having different subjects, serial numbers, validity bounds or signatures. A chain contains multiple certificates; never assemble a validity interval from one and a fingerprint from another.

## Example
For a fictional certificate with bounds 2026-01-01T00:00:00Z to 2027-01-01T00:00:00Z, a review on the latter instant is inside the reported interval; one second later is after it. This says nothing about whether an application accepts the certificate. If the source contains only notAfter, the lower bound is unknown. Use a single public certificate file or a complete metadata excerpt to revise the record.

## Trust is separate
Hostname matching, purpose constraints, chain construction, trust anchors, revocation and endpoint association are independent of this calculation. Document the source and the expected service before comparing successive observations. Never import private keys.

## Reference
https://www.rfc-editor.org/rfc/rfc5280

## Documentary value validation
A repeated clause, an unsupported value or an invalid numeric/date format is unresolved, even if its label is present. Compare with the original capture. A structurally valid summary is not evidence that the underlying measurement was accurate.

This example duplicates a bundled review intentionally to demonstrate local pack authoring. Disable the pack after verifying the behavior.
