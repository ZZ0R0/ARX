# DNS zones and authority — quick reference

## Capture

- Known domain and provenance
- Authority answer or explicit unknown
- No newly inferred scope

## Interpret

- NXDOMAIN differs from an empty answer for an existing name.
- REFUSED can indicate resolver policy.
- An answer can come from cache; inspect its flags before concluding authority.

## Boundary

Do not follow returned hosts automatically or infer assessment scope from DNS records.

## Capture quality

Use the offline capture structure review to document recognized packet counts, truncation and timestamp regressions within one interface and section. Keep collection scope and the source digest. A structural summary is not protocol decoding, packet-loss measurement or proof of service behavior. See the independent capture-quality guide.
