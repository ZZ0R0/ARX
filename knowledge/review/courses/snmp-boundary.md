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

## References

- https://www.rfc-editor.org/rfc/rfc3411
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
