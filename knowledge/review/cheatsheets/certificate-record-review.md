# Review recorded certificate metadata — quick reference

- Confirm source and endpoint association.
- Record capture time and reported validity dates.
- Compare the recorded fingerprint with the authorized inventory if available.

The metadata review itself is documentary only. The optional offline trust diagnostic verifies supplied public material, not the live endpoint.

## Repeat observation
- Record explicit UTC capture/review time and compare it with both reported dates.
- Fingerprint identifies certificate bytes, not necessarily a distinct public key.
- Confirm rotation independently against the authorized inventory.
- Keep old and new records; do not infer endpoint trust from a local file.


## Optional offline trust diagnostic
- Choose the public leaf certificate, a separately approved set of trust anchors and any required intermediate certificates. The default OS trust store is deliberately excluded. Never import private keys.
- Record the expected DNS name or IP and explicit UTC instant. A successful result means OpenSSL accepted the supplied chain for server use under the selected policy (authentication security level 2, depth limit 12). Name matching follows the installed OpenSSL policy, including its applicable subject-name fallback; it is not a browser conformance test.
- A negative result can arise from a missing intermediate, an unsuitable anchor, name mismatch, time bounds or algorithm constraints. An operational failure is indeterminate. Review the tool output before attaching the result.
- Record source digests and keep original public files independently. No revocation, online retrieval or verification of what a live endpoint actually presents. The attached summary omits raw output and certificates.
