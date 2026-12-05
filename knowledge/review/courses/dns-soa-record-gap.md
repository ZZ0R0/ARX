# Collect reviewed DNS SOA metadata

## Concept

An SOA record describes zone administration and timer values. A captured answer is not proof of authoritative service behavior, scope or freshness.

## Interpretation

Serial numbers are unsigned 32-bit values; serial arithmetic and rollover mean a larger decimal value is not always newer. Refresh, retry and expiry relate to secondary zone maintenance. Minimum TTL has negative caching semantics under RFC 2308. A single excerpt cannot establish the response flags or server role.

## Reviewed workflow

1. Confirm the selected endpoint and origin of the collected excerpt.
2. Use the metadata adapter to prepare a descriptive fact, or record why the evidence is unavailable.
3. Compare only with independently verified administrative information.
4. Review the fact and document uncertainty.

## Worked example

A synthetic endpoint has a record captured on Monday. Another capture shows a different value on Tuesday. Treat them as observations at different times, not as evidence of unauthorized changes. Review the source and record a justified revision.

## Limitations

A single explicitly approved SOA request or offline evidence review is supported. No recursion, discovery, automatic finding or scope expansion.

Reference: https://www.rfc-editor.org/rfc/rfc1035

## Integrated diagnostic

ARX enables acquisition only for a registered open DNS endpoint with exactly one valid observed or confirmed domain in the host-wide/current-service context. The selected transport is retained. The response must be non-truncated, successful and contain exactly one SOA answer for that recorded owner. Other outcomes remain unresolved; document them separately. An SOA answer and its AA bit are observations, not proof of authority or DNSSEC authenticity. Compare serials under RFC 1982, and do not infer a change from a single capture. Review the draft and its provenance before recording or revising it. Synthetic demonstrations do not perform network diagnostics.
