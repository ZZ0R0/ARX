# Review recorded certificate metadata — quick reference

- Confirm source and endpoint association.
- Record capture time and reported validity dates.
- Compare the recorded fingerprint with the authorized inventory if available.

No trust, chain, name or live endpoint validation is performed. This review is documentary only.

## Repeat observation
- Record explicit UTC capture/review time and compare it with both reported dates.
- Fingerprint identifies certificate bytes, not necessarily a distinct public key.
- Confirm rotation independently against the authorized inventory.
- Keep old and new records; do not infer endpoint trust from a local file.
