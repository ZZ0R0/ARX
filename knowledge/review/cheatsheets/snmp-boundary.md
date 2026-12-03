# Review SNMP management exposure — quick reference

## Capture

- Version evidence
- Management audience
- Read/write policy

## Interpret

- The port does not establish protocol version.
- A management object is not necessarily accessible or writable.

## Boundary

No community-string guessing, management requests or writes are generated.

## Evidence checklist

- Protocol version if documented
- Management role
- Security policy
- Object-level permission evidence

## Example interpretation

A synthetic inventory identifies a UDP management endpoint, while a configuration export states that monitoring is read-only for a named management role. This is a declared access policy; it does not demonstrate that every object is visible or that the role can modify device configuration.
