# SSH host trust and principal identity — quick reference

## Capture

- Host key trust policy
- Documented authentication and privilege boundary
- Version evidence and limitations

## Interpret

- A changed host key may indicate a legitimate replacement or an unexpected endpoint.
- A supported authentication method is not proof that a particular account is valid.
- A session does not imply root privileges.

## Boundary

Do not bypass host-key validation or store private keys in the unencrypted mission database.
