# Review database configuration attribution — quick reference

- Ownership and boundary
- Baseline and source
- Documented relationship or unknown

## Avoid unsupported conclusions

- Co-location does not establish application connectivity.
- Configuration metadata does not prove access or affected software versions.

Reference: https://www.postgresql.org/docs/current/runtime-config.html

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
