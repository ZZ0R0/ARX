# Collect reviewed certificate metadata

## Purpose
The graph distinguishes the observed service from its supporting metadata. A missing record means that the assessment has not documented this evidence, not that the service lacks a security control.

## Review workflow
1. Select the endpoint that the original evidence describes.
2. Open **Import structured discoveries** and select the certificate adapter. Use only a previously collected response or public certificate.
3. Preview the proposed facts. Record an explicit source and resolve conflicts before accepting.
4. Return to Next Steps. The gap review disappears once a reviewed record exists, and a distinct interpretation review becomes available.

## Example
Two services on the same host may report different metadata. A record for TCP port 443 does not fill the gap for port 8443. A hypothetical record does not satisfy the evidence condition.

## Interpretation
Distinguish observations, policy expectations and conclusions. Capture time and provenance matter; a response or certificate alone does not establish current behavior, authorization, trust or exploitability.

## References
- https://www.rfc-editor.org/rfc/rfc5280

## Local inspection

Select a public PEM certificate file in the metadata adapter. ARX invokes the fixed local OpenSSL reader and prepares the dates and fingerprint for review. The optional implicit TLS handshake template is available only for explicit TLS protocol labels over TCP. Without SNI, it may show the default certificate. FTPS is not assumed to be implicit. No chain or trust decision is made.
