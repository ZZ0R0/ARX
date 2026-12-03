# Review Kerberos realm and trust model

## Principle

Kerberos relies on a trusted key distribution center and time-sensitive tickets. A realm identifies an authentication administration boundary. Service principals name services, while authorization is decided by the resource that receives the authenticated identity.

## Method

- Establish the documented realm and service ownership from the authorized inventory.
- Review time synchronization and trust policy evidence.
- Record the observed principal-to-resource relationship without inferring access from the realm name.

## Interpretation

- Authentication and authorization are distinct.
- Identical account labels can refer to distinct realms.
- Clock errors can affect authentication without implying a security defect.

## Limitations

No tickets, keys, password attempts or authentication operations are generated.

## References

- https://www.rfc-editor.org/rfc/rfc4120
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
