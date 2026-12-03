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

## Deep dive: Principals, realms and trust

Kerberos uses principals and tickets issued by a key distribution center. The realm identifies an administrative namespace. Service principals identify services; trust between realms concerns ticket acceptance and has direction and policy. Clock synchronization and name resolution affect authentication.

## Worked example (synthetic)

A synthetic administrator inventory records two realms and one documented trust direction. Keep the realms separate and retain the evidence for that direction. Do not infer reciprocal trust or access to resources merely because two names share a DNS suffix.

## Interpretation and evidence quality

A realm string or a service principal name alone does not demonstrate a valid ticket, credential, trust path or authorization. Distinguish configuration evidence from observed authentication outcomes.

## References

- https://www.rfc-editor.org/rfc/rfc4120
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
