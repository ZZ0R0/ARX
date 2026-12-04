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
