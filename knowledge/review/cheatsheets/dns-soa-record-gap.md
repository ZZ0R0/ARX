# Collect reviewed DNS SOA metadata — quick reference

- Confirm endpoint and source.
- Record only the selected descriptive metadata.
- Distinguish reported values from independently verified facts.
- Do not infer access, vulnerability or authorization.
- Review and revise conflicts explicitly.

Reference: https://www.rfc-editor.org/rfc/rfc1035

## Integrated diagnostic

ARX enables acquisition only for a registered open DNS endpoint with exactly one valid observed or confirmed domain in the host-wide/current-service context. The selected transport is retained. The response must be non-truncated, successful and contain exactly one SOA answer for that recorded owner. Other outcomes remain unresolved; document them separately. An SOA answer and its AA bit are observations, not proof of authority or DNSSEC authenticity. Compare serials under RFC 1982, and do not infer a change from a single capture. Review the draft and its provenance before recording or revising it. Synthetic demonstrations do not perform network diagnostics.
