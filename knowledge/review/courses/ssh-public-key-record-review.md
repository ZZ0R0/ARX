# Interpret recorded SSH public key metadata

## Concept

A public-key fingerprint summarizes key material. A host key authenticates a server only in the context of an independently trusted identity. A user public key is a different role.

## Interpretation

An algorithm and reported key size describe the source key, not whether a connection is secure. Key rotation and multiple algorithms can produce different legitimate fingerprints. A copied fingerprint is not independently verified. Do not equate public-key metadata with access or a private credential.

## Reviewed workflow

1. Confirm the selected endpoint and origin of the collected excerpt.
2. Use the metadata adapter to prepare a descriptive fact, or record why the evidence is unavailable.
3. Compare only with independently verified administrative information.
4. Review the fact and document uncertainty.

## Worked example

A synthetic endpoint has a record captured on Monday. Another capture shows a different value on Tuesday. Treat them as observations at different times, not as evidence of unauthorized changes. Review the source and record a justified revision.

## Limitations

Offline evidence review only. No network request, automatic finding or scope expansion.

Reference: https://www.rfc-editor.org/rfc/rfc4251

## Local public material

Select one OpenSSH public key file in the metadata adapter. ARX derives the SHA-256 fingerprint from the decoded SSH wire blob and reports structural key length. No comment or raw key is retained. The association with the endpoint must still be confirmed. RSA, Ed25519 and uncompressed NIST ECDSA keys are supported; structural checks are not cryptographic key validation.

## Comparing key observations
A fingerprint is a digest of public-key bytes. The same key may be serialized with different comments or filenames without changing its fingerprint. The reported algorithm and bit length are metadata, not a guarantee of implementation security. A host may legitimately have multiple key algorithms and rotate them at different times.

Document whether the observation comes from an administrator-provided public file, a trusted inventory or an independently authenticated session. A local public key file does not establish that a remote service presents that key. Compare the same algorithm and context before interpreting a changed fingerprint; confirm changes with the owner's authorized rotation record. ARX retains a single current typed summary for this endpoint and type, with previous revisions, so do not treat it as a complete inventory of every host key. Never import private key material.
