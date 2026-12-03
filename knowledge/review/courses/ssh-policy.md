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
