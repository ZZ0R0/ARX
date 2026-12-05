# Service fingerprinting — quick reference

## Capture

- Product and version, or explicit unknown
- Source and observation date

## Interpret

- An absent banner means unknown, not absent service.
- A version string alone is not proof of vulnerability.
- A filtered endpoint is not equivalent to a closed one.

## Boundary

Do not infer operating system, patch state or access from a port number alone.

## Capture quality

Use the offline capture structure review to document recognized packet counts, truncation and timestamp regressions within one interface and section. Keep collection scope and the source digest. A structural summary is not protocol decoding, packet-loss measurement or proof of service behavior. See the independent capture-quality guide.
