# SSH public key evidence completeness

Algorithm, reported length and fingerprint belong to one public key. An isolated fingerprint does not establish its algorithm, role or origin.

## What a fingerprint represents
OpenSSH reports a SHA-256 digest of the binary public key blob as unpadded base64. The comment in a public key file is arbitrary and is not part of that digest. The algorithm and reported bit length describe the key representation; comparing bit lengths across RSA and elliptic-curve schemes is not a security-strength comparison.

## Roles and provenance
A server host key is used to establish server identity in a trust context. A user public key is instead associated with user authentication. A digest alone does not distinguish these roles. An inventory may contain several keys for the same server, for algorithm agility or rotation.

## Exercise
Take two synthetic fingerprint strings or two independently obtained public records belonging to the same intended key. Check algorithm and role, compare digest text, and document whether the source and time match. Equality of the strings is narrower than verification of ownership; inequality can be legitimate rotation. A summary containing only the digest is incomplete. Use the local public-key inspector for a public file, never a private one.

## Boundaries
This workflow does not contact an SSH service, infer authentication capability or establish trust.

## Reference
https://www.rfc-editor.org/rfc/rfc4251

## Documentary value validation
A repeated clause, an unsupported value or an invalid numeric/date format is unresolved, even if its label is present. Compare with the original capture. A structurally valid summary is not evidence that the underlying measurement was accurate.
