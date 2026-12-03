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
