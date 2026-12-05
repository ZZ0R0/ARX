# Review recorded HTTP metadata

## Principle
A captured response describes one transaction. A policy header can be supplied by an intermediary and does not prove a policy works.

## Review workflow
- Confirm capture provenance and endpoint association.
- Compare only the recorded fields with the intended service behavior.
- Document gaps and conclusions independently.

## Interpretation
- A status code is not an authorization proof.
- An absent field in one response is not a global property.
- A media type describes the representation, not the application implementation.

## Example
For a fictional service, a reviewed excerpt is stored with its endpoint and source. If a later capture changes the recorded metadata, retain the previous revision and document the reason for the change. Do not equate different observations with a confirmed security finding.

## Comparing successive responses
Record the method, request path, scheme, authority, capture time and observation source. Two HEAD responses are comparable only when the request context is comparable. A proxy or load balancer can change the response independently of the origin.

| Field | What the record can establish | What it cannot establish |
|---|---|---|
| Status | Response status for one transaction | Access policy on other resources |
| Content-Type | Reported media type | Actual body or application implementation |
| Content-Length | Reported representation length | Measured body size for HEAD |
| Cache-Control | Presence of a header | Actual cache behavior or directive values |
| CSP / HSTS | Presence in this response | Effectiveness, full policy or deployment-wide coverage |

ARX deliberately summarizes presence rather than storing arbitrary header values. For a configuration assessment, compare the policy in an independently reviewed configuration artifact with the owner's requirements. A change in one response is an observation, not a confirmed issue. Use the same typed endpoint record for a repeat measurement; the previous revision is retained.

## Limits
This review does not generate network traffic, assess exploitable weaknesses or infer policy effectiveness.

## Reference
https://www.rfc-editor.org/rfc/rfc9110

## Owner-approved response policy review

Compare a separately approved policy against a single transaction or a bounded set of comparable captured responses. The normalized review accepts up to 20 redacted header blocks, each with a separate digest, and up to 32 controls. Confirm the request scheme, authority, method, path, intermediary and capture time before considering the policy applicable. Redaction must preserve the policy headers.

| Normalized evidence | Interpretation boundary |
|---|---|
| HTTP status | One transaction, not authorization across resources |
| HSTS max-age and includeSubDomains | Literal declaration; application depends on secure transport and client state |
| X-Content-Type-Options | Supported literal nosniff token only |
| Referrer-Policy | One recognized token; fallback lists not interpreted |
| CSP / CSP-Report-Only | Header presence only, never directive strength |
| Cache-Control | Selected unqualified directives and decimal max-age; not measured cache behavior |

A duplicated or unsupported field does not provide a reliable normalized value. Missing value keys stay unresolved. Explicit presence keys mean presence in the supplied block only. A separate policy may require a particular declared value or range; ARX ships no recommended baseline. For example, an invented policy accepting a duration of 60–120 seconds yields a different result for a declaration of 30 seconds, but does not establish a security weakness. A review summary includes scope, control identifiers, states and original source hashes, not raw header values. No requests are issued and no outcome is automatically changed.

## Capture quality

Use the offline capture structure review to document recognized packet counts, truncation and timestamp regressions within one interface and section. Keep collection scope and the source digest. A structural summary is not protocol decoding, packet-loss measurement or proof of service behavior. See the independent capture-quality guide.
