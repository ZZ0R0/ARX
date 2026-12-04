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

## Limits
This review does not generate network traffic, assess exploitable weaknesses or infer policy effectiveness.

## Reference
https://www.rfc-editor.org/rfc/rfc9110
