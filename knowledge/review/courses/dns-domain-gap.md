# Record missing naming context

## Principle

DNS server addresses and zone names are independent identifiers. A zone should come from approved inventory or recorded evidence, not from assumptions.

## Why ARX suggests this review

A DNS endpoint is observed without a confirmed or observed domain label on this machine.

## Review procedure

1. Review existing inventory and owner-provided naming documentation.
2. Record a domain with the correct provenance if supported.
3. Keep the naming context unknown if the evidence is insufficient.

## Interpretation

- No domain recorded does not mean that no zone exists.
- A hypothesis is not a resolved parameter.

## Record in ARX

- Observed namespace or documented unknown
- Source and scope

## Limits

Documentation and review of recorded observations only. No access, authorization or vulnerability is inferred.

## References

- https://www.rfc-editor.org/rfc/rfc1034
- HTB Academy Footprinting (topic reference, original ARX content; not official course material).

Scope: an observation explicitly linked to another endpoint does not resolve this evidence gap. Host-wide observations provide context only.
