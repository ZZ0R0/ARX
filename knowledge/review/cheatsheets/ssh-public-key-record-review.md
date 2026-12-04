# Interpret recorded SSH public key metadata — quick reference

- Confirm endpoint and source.
- Record only the selected descriptive metadata.
- Distinguish reported values from independently verified facts.
- Do not infer access, vulnerability or authorization.
- Review and revise conflicts explicitly.

Reference: https://www.rfc-editor.org/rfc/rfc4251

## Local public material

Select one OpenSSH public key file in the metadata adapter. ARX derives the SHA-256 fingerprint from the decoded SSH wire blob and reports structural key length. No comment or raw key is retained. The association with the endpoint must still be confirmed. RSA, Ed25519 and uncompressed NIST ECDSA keys are supported; structural checks are not cryptographic key validation.

## Repeat observation
- Identify algorithm, fingerprint and independently reviewed source.
- Compare equivalent key types and service context.
- Confirm changes against authorized rotation records.
- A single current summary is not a complete host key inventory; never store private keys.
