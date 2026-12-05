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

## Technical lesson: Kerberos ticket lifecycle and administrative scope

Kerberos separates the client, the authentication service, the ticket-granting service and the application server. A ticket-granting ticket and a service ticket have different intended audiences. A service ticket represents an assertion for a particular service within the authentication policy and validity interval; it is not itself a grant of application privileges. A service principal belongs to a realm and names the intended service.

Time synchronization matters because ticket acceptance is time-sensitive. Trust relationships are directional and may be constrained by local policy. DNS labels and realm names may be related by administrative convention but are not interchangeable. Even where authentication is accepted across an administrative boundary, the resource still decides access using its authorization rules.

## Practice case (synthetic, offline)

A synthetic owner report documents a service principal in realm BLUE.EXAMPLE.TEST, a clock offset of 120 seconds, and a one-way administrative trust statement involving GREEN.EXAMPLE.TEST. An application audit record says authentication was accepted for a reporting principal at 10:00 UTC. The report contains no object-access decision or ticket lifetime.

Questions: Can the reviewer conclude the principal has access to every service in BLUE? Can the trust statement be reversed? Does the clock offset alone establish that authentication will fail?

## Worked correction

None follows. The authentication record is limited to the named service, time and principal. Trust direction must be retained exactly as defined by its source, including which realm accepts assertions from which. The clock offset needs the service policy and measurement context before interpreting it. Keep authorization and lifetime unknown and avoid copying ticket material into ARX.

## Evidence checklist

- Realm and service principal namespace
- Evidence time, validity context and clock source
- Precisely documented trust direction and restrictions
- Independent application authorization decision
