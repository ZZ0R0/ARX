# RPC service discovery and role boundaries: quick reference

## Record

- Recorded RPC family
- Mapping versus application role
- Documented authorization boundary

## Check

- Distinguish ONC RPC and Microsoft RPC using recorded service metadata.
- Record an explicit interface relationship only when supported by evidence.
- Separate inventory confidence from access confidence in the report.

## Avoid assuming

- A mapping service does not establish permission to invoke an interface.
- Port numbers alone are insufficient to infer the RPC family.

An interface inventory is distinct from a list of verified permissions.

Reference: https://www.rfc-editor.org/rfc/rfc5531

## Capture quality

Use the offline capture structure review to document recognized packet counts, truncation and timestamp regressions within one interface and section. Keep collection scope and the source digest. A structural summary is not protocol decoding, packet-loss measurement or proof of service behavior. See the independent capture-quality guide.
