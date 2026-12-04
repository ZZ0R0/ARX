# Interpret recorded DNS SOA metadata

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

Offline evidence review only. No network request, automatic finding or scope expansion.

Reference: https://www.rfc-editor.org/rfc/rfc1035

## Interpreting SOA changes
The SOA owner identifies the zone described by the response. MNAME and RNAME are administrative metadata, not proof of control. The serial is a 32-bit sequence value; it is not necessarily a date. Serial ordering across wraparound uses serial-number arithmetic (RFC 1982), not ordinary numeric ordering. Equal serials do not independently establish identical zone contents.

Refresh, retry and expire describe secondary-server behavior; the final SOA field participates in negative caching (RFC 2308). The TTL of the response itself is distinct. Record which resolver or authoritative source produced the result, the query name and time. Compare only like-for-like observations. Different serials may be caused by ordinary propagation or deliberate maintenance. Consult the zone owner's change record before reaching an operational conclusion.
