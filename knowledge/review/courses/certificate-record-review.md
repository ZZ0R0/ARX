# Review recorded certificate metadata

## Principle
A certificate validity interval and fingerprint describe a certificate, not the complete trust decision. Dates alone cannot establish identity or chain validation.

## Review workflow
- Confirm source and endpoint association.
- Record capture time and reported validity dates.
- Compare the recorded fingerprint with the authorized inventory if available.

## Interpretation
- A fingerprint identifies certificate bytes only if independently calculated from those bytes.
- A reported date is not a verified current validity state.
- A changed fingerprint can reflect legitimate rotation.

## Example
For a fictional service, a reviewed excerpt is stored with its endpoint and source. If a later capture changes the recorded metadata, retain the previous revision and document the reason for the change. Do not equate different observations with a confirmed security finding.

## Interpreting renewal and rotation
The reported interval is inclusive at its endpoints. Compare it with an explicitly recorded UTC observation time, not an unspecified local clock. A later review may have a different date from the original capture. If either endpoint of the interval is missing, record that limitation.

A SHA-256 fingerprint is a digest of a particular certificate, not a public-key identifier. Renewal may keep the same public key while changing certificate bytes and fingerprint. A new fingerprint may also reflect a different virtual host or intermediary. Name verification, chain construction, trust anchors, revocation policy and usage constraints are independent checks. Do not equate an interval containing the review time with successful certificate validation.

For successive captures, record the source and intended service, compare against the owner's certificate inventory or rotation record, and preserve both revisions. A certificate file from an administrator is not proof that the endpoint currently presents it.

## Limits
The metadata review itself is documentary only. The optional offline trust diagnostic verifies supplied public material, not the live endpoint.

## Reference
https://www.rfc-editor.org/rfc/rfc5280


## Optional offline trust diagnostic
- Choose the public leaf certificate, a separately approved set of trust anchors and any required intermediate certificates. The default OS trust store is deliberately excluded. Never import private keys.
- Record the expected DNS name or IP and explicit UTC instant. A successful result means OpenSSL accepted the supplied chain for server use under the selected policy (authentication security level 2, depth limit 12). Name matching follows the installed OpenSSL policy, including its applicable subject-name fallback; it is not a browser conformance test.
- A negative result can arise from a missing intermediate, an unsuitable anchor, name mismatch, time bounds or algorithm constraints. An operational failure is indeterminate. Review the tool output before attaching the result.
- Record source digests and keep original public files independently. No revocation, online retrieval or verification of what a live endpoint actually presents. The attached summary omits raw output and certificates.
