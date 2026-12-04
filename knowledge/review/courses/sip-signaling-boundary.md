# SIP signaling and media separation

## Principle

SIP establishes, modifies and terminates multimedia sessions. Signaling and media transport are separate; an intermediary can route signaling without terminating media. Authentication, registration and call policy are distinct.

## Investigation from existing evidence

- Distinguish signaling roles using existing architecture documentation.
- Record which facts concern signaling and which concern media transport.
- Document privacy and retention requirements from the owner.

## Interpreting observations

- A SIP endpoint does not prove that media flows through that machine.
- A registration record does not establish calling permissions.

## Worked example (synthetic)

A synthetic voice gateway exposes a SIP endpoint. The media path is not observed and is left unknown.

**Important:** Do not infer identities or telephone routing from a port number.

## Record in ARX

- Signaling role
- Recorded transport policy
- Documented media boundary

Store the original source and observation time. Use an explicit unknown when evidence is missing. Separate the facts from their interpretation; a service label is an observation, not proof of identity, authorization or compromise.

## Review questions

- Which observation supports the recorded protocol?
- Which claim is still unknown?
- Which source would support the documented policy?

## References

https://www.rfc-editor.org/rfc/rfc3261

Related study area: service inventory and protocol literacy. The HTB Footprinting link is a general study reference, not a claim that the module covers this specific protocol.
