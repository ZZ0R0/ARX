# SSH host trust and principal identity

## Principle

SSH authenticates a server using its host key and establishes an encrypted channel. User authentication is a separate protocol operation. Trusting a host key does not grant access to a user account, and a public key is not a private credential.

## Method

- Review the recorded SSH product and endpoint.
- Compare an independently obtained host-key fingerprint with trusted inventory.
- Document the configured authentication policy and intended administrative audience.

## Interpretation

- A changed host key may indicate a legitimate replacement or an unexpected endpoint.
- A supported authentication method is not proof that a particular account is valid.
- A session does not imply root privileges.

## Limitations

Do not bypass host-key validation or store private keys in the unencrypted mission database.

## Deep dive: Transport, host keys and account policy

SSH transport authenticates the server and negotiates encryption and integrity; user authentication and connection channels are distinct layers. A server key identifies a presented cryptographic endpoint, while a user account identifies a principal in a particular namespace.

## Worked example (synthetic)

Two synthetic servers present the same product banner but different host key fingerprints. Record two endpoints and their observed keys. A shared banner does not make them the same host; identical keys would still require owner confirmation before merging records.

## Interpretation and evidence quality

A successful transport handshake does not prove a user can authenticate. Document the source of any owner-supplied policy, and distinguish advertised methods from actual authorization.

## References

- https://www.rfc-editor.org/rfc/rfc4251
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting

## Technical lesson: SSH transport, host identity and user authorization

SSH establishes a protected transport and authenticates a server host key according to the client's trust policy. A host key fingerprint is a digest of public material, not proof that the key belongs to a particular host. User authentication is a separate stage; server configuration may constrain methods and principal selection. A session may provide a shell, subsystem or a restricted command according to account and server policy.

A public key can be associated with an identity, but possession of public material does not demonstrate control of the private key. The negotiated algorithms belong to an individual connection. A declared configuration and an effective session policy can diverge through included files or conditional configuration. Preserve the observed endpoint and independent trust source when evaluating a fingerprint.

## Practice case (synthetic, offline)

An approved asset record associates fingerprint A with a training SSH endpoint. A later owner-supplied public key has fingerprint B. A maintenance ticket mentions a key rotation but omits the endpoint and timestamp. A documented session says the user can access a restricted reporting subsystem.

Questions: Is B automatically trustworthy because a rotation was planned? Does subsystem access prove shell access? Does one negotiated algorithm establish the entire server policy?

## Worked correction

No. Compare the fingerprints using the existing ARX tool, retain the two revisions, and request independently authenticated rotation evidence identifying the endpoint and time. Record the observed subsystem access separately from shell permissions. Use an approved effective configuration report to establish broader policy; the single negotiation is only one observation.

## Evidence checklist

- Endpoint, key algorithm and full fingerprint
- Independent trust source and rotation history
- Observed authentication context without secrets
- Session type and independently documented permissions
