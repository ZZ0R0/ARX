# Review application configuration evidence — quick reference

- Configuration ownership
- Baseline and observed difference
- Provenance and affected component

## Avoid unsupported conclusions

- Co-location does not establish a dependency.
- A proxy header is not proof of backend configuration.

Reference: https://www.rfc-editor.org/rfc/rfc9110

## Offline comparison

- Record policy ID/revision, observation source and capture time.
- Use one reviewed identifier and one tab-separated non-sensitive value per line.
- Confirm comparable scope, units and layer; review equal, different, missing and not-covered separately.
- Copy the reviewed summary only; no automatic compliance or finding verdict.

## Declarative control review

- Use approved policy JSON schema 1 and a reviewed settings TSV; document the effective layer and units.
- `present`: declaration only; `exact`: exact string; `one-of`: approved enumeration.
- `integer-range`: inclusive decimal boundaries; `contains-all`: all required distinct list members.
- Missing or malformed values stay unresolved; a difference is not a finding by itself.
- Attach the reviewed summary, preserve original files and their two digests.

## Approved response policy
- Supply separately approved JSON and 1–20 comparable redacted response blocks. Preserve policy headers when redacting.
- Presence is yes/no; unsupported or ambiguous value declarations are unresolved. CSP is presence-only.
- Compare the documented policy, not an assumed universal baseline. Keep per-capture digests and scope.
- Attach the minimized review only after confirmation; record the investigation outcome separately.
