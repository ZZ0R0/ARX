# DHCP lease provenance

## Principle

DHCP distributes network configuration through leases. An address lease, a client identifier and a relay record refer to different parts of the allocation process.

## Evidence model

- Lease validity interval and address allocation source
- Documented server or relay role
- Network owner and uncertainty

## Review procedure

- Compare a redacted lease record to the approved address inventory.
- Distinguish the allocation server from the relay and the client.
- Record lease start and expiration rather than treating an address as permanent.

## Interpretation

- A lease does not establish a permanent device identity.
- A server label does not establish ownership of every allocated address.

## Worked example

A synthetic lease for 192.0.2.111 has expired; retain its historical association and request current inventory confirmation.

## Recording the result

For each observation retain the source, collection date, applicable policy revision when available, and uncertainty. Distinguish an observed fact from a claim that still needs corroboration. Record the absence of evidence separately from noncompliance.

## Scope and references

Offline review only. Protocol reference: https://www.rfc-editor.org/info/rfc2131/. Related general learning: HTB Academy Footprinting (not a claim that this protocol is covered in that module).
