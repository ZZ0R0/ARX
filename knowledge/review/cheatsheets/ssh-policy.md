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

## SSH transport, host identity and user authorization: decision checklist

- Endpoint, key algorithm and full fingerprint
- Independent trust source and rotation history
- Observed authentication context without secrets
- Session type and independently documented permissions

## Case reminder

No. Compare the fingerprints using the existing ARX tool, retain the two revisions, and request independently authenticated rotation evidence identifying the endpoint and time. Record the observed subsystem access separately from shell permissions. Use an approved effective configuration report to establish broader policy; the single negotiation is only one observation.
