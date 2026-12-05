# RPC service discovery and role boundaries

## Principle

Remote procedure call frameworks describe interfaces through which clients invoke remote services. Endpoint mapping helps locate interfaces; a mapping service is not the same as the application service or its authorization policy.

## Investigation from existing evidence

- Distinguish ONC RPC and Microsoft RPC using recorded service metadata.
- Record an explicit interface relationship only when supported by evidence.
- Separate inventory confidence from access confidence in the report.

## Interpreting observations

- A mapping service does not establish permission to invoke an interface.
- Port numbers alone are insufficient to infer the RPC family.

## Worked example (synthetic)

A synthetic machine records rpcbind but no mapped application interfaces. The application inventory is incomplete, not evidence of absence.

**Important:** An interface inventory is distinct from a list of verified permissions.

## Record in ARX

- Recorded RPC family
- Mapping versus application role
- Documented authorization boundary

Store the original source and observation time. Use an explicit unknown when evidence is missing. Separate the facts from their interpretation; a service label is an observation, not proof of identity, authorization or compromise.

## Review questions

- Which observation supports the recorded protocol?
- Which claim is still unknown?
- Which source would support the documented policy?

## References

https://www.rfc-editor.org/rfc/rfc5531

Related study area: service inventory and protocol literacy. The HTB Footprinting link is a general study reference, not a claim that the module covers this specific protocol.

## Capture quality

Use the offline capture structure review to document recognized packet counts, truncation and timestamp regressions within one interface and section. Keep collection scope and the source digest. A structural summary is not protocol decoding, packet-loss measurement or proof of service behavior. See the independent capture-quality guide.
