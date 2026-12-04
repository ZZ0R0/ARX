# Interpret recorded DNS SOA metadata — quick reference

- Confirm endpoint and source.
- Record only the selected descriptive metadata.
- Distinguish reported values from independently verified facts.
- Do not infer access, vulnerability or authorization.
- Review and revise conflicts explicitly.

Reference: https://www.rfc-editor.org/rfc/rfc1035

## Repeat observation
- Confirm zone owner, queried name, source and UTC capture time.
- Serial is a sequence value; use RFC 1982 for wraparound interpretation.
- Distinguish response TTL, secondary refresh/retry/expire and negative caching.
- Preserve the prior revision; corroborate changes with the zone owner.
