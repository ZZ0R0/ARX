# Review SNMP management exposure

## Principle

SNMP describes managed objects using identifiers in management information bases. Security properties vary by protocol version and configured security model. Read-only management and configuration changes have distinct risk and authorization requirements.

## Method

- Identify the intended management system and approved network audience.
- Review authoritative configuration evidence for protocol version and access mode.
- Document any unsupported assumptions and retain the original inventory record.

## Interpretation

- The port does not establish protocol version.
- A management object is not necessarily accessible or writable.

## Limitations

No community-string guessing, management requests or writes are generated.

## Architecture and distinctions

SNMP represents management information as objects identified by OIDs. A manager and agent have distinct roles; a notification receiver is not necessarily a device-management interface. Versions differ in their authentication and privacy models. Management-plane reachability does not prove read or write authorization.

## Worked example — synthetic evidence

A synthetic inventory identifies a UDP management endpoint, while a configuration export states that monitoring is read-only for a named management role. This is a declared access policy; it does not demonstrate that every object is visible or that the role can modify device configuration.

## Recording the result in ARX

- Identify management agent, manager and notification roles from inventory.
- Record the documented security model without retaining sensitive authentication material.
- Distinguish read access, notification delivery and configuration modification.

## Evidence checklist

- Protocol version if documented
- Management role
- Security policy
- Object-level permission evidence


## References

- https://www.rfc-editor.org/rfc/rfc3411
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
