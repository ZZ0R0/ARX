# SIP signaling and media separation: quick reference

## Record

- Signaling role
- Recorded transport policy
- Documented media boundary

## Check

- Distinguish signaling roles using existing architecture documentation.
- Record which facts concern signaling and which concern media transport.
- Document privacy and retention requirements from the owner.

## Avoid assuming

- A SIP endpoint does not prove that media flows through that machine.
- A registration record does not establish calling permissions.

Do not infer identities or telephone routing from a port number.

Reference: https://www.rfc-editor.org/rfc/rfc3261
