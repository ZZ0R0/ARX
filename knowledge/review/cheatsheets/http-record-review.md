# Review recorded HTTP metadata — quick reference

- Confirm capture provenance and endpoint association.
- Compare only the recorded fields with the intended service behavior.
- Document gaps and conclusions independently.

This review does not generate network traffic, assess exploitable weaknesses or infer policy effectiveness.

## Repeat observation
- Compare the same method, path, authority and scheme; document capture time.
- Compare status, media type and header presence; do not infer directive values.
- For a policy decision, consult the approved configuration separately.
- Revise the existing typed observation only after checking both sources.

## Approved response policy
- Supply separately approved JSON and 1–20 comparable redacted response blocks. Preserve policy headers when redacting.
- Presence is yes/no; unsupported or ambiguous value declarations are unresolved. CSP is presence-only.
- Compare the documented policy, not an assumed universal baseline. Keep per-capture digests and scope.
- Attach the minimized review only after confirmation; record the investigation outcome separately.

## Capture quality

Use the offline capture structure review to document recognized packet counts, truncation and timestamp regressions within one interface and section. Keep collection scope and the source digest. A structural summary is not protocol decoding, packet-loss measurement or proof of service behavior. See the independent capture-quality guide.
