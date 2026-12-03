# Review Kerberos realm and trust model — quick reference

## Capture

- Realm identity
- Trust policy source
- Observed service principal context

## Interpret

- Authentication and authorization are distinct.
- Identical account labels can refer to distinct realms.
- Clock errors can affect authentication without implying a security defect.

## Boundary

No tickets, keys, password attempts or authentication operations are generated.
