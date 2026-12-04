# Review recorded certificate metadata

## Principle
A certificate validity interval and fingerprint describe a certificate, not the complete trust decision. Dates alone cannot establish identity or chain validation.

## Review workflow
- Confirm source and endpoint association.
- Record capture time and reported validity dates.
- Compare the recorded fingerprint with the authorized inventory if available.

## Interpretation
- A fingerprint identifies certificate bytes only if independently calculated from those bytes.
- A reported date is not a verified current validity state.
- A changed fingerprint can reflect legitimate rotation.

## Example
For a fictional service, a reviewed excerpt is stored with its endpoint and source. If a later capture changes the recorded metadata, retain the previous revision and document the reason for the change. Do not equate different observations with a confirmed security finding.

## Limits
No trust, chain, name or live endpoint validation is performed. This review is documentary only.

## Reference
https://www.rfc-editor.org/rfc/rfc5280
