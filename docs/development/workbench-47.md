# WB-47 — Evidence completeness and offline interpretation

## Business change

A recorded typed metadata fact is not necessarily a complete documentary record. The four bundled `metadataIncomplete` rules match a recorded, observed/confirmed fact of the exact host, transport/port and metadata type, where recognizable summary clauses are missing. An absent fact is still handled by the existing gap rule. Existing interpretation rules can coexist with the new completeness review; this supports recording unknowns rather than blocking all work. A closed endpoint or hypothetical record cannot trigger these completeness rules. Facts are indexed by endpoint and kind within each host, so metadata rules no longer repeatedly scan every host entity.

The predicate examines adapter-summary clause prefixes with a nonempty value. It is intentionally a documentary shape check, not an authenticated or fully parsed schema. Free-form or older partial notes can trigger the review; a fabricated note can imitate a complete summary. Each fact is checked separately, without combining values from different records. No new local pack capability, command renderer, network request, or vulnerability inference. No new schema migration or dependency.

From the corresponding Next Step, existing acquisition and revision UI remains available. Three offline interpretation calculators in the advice inspector accept explicitly entered values: certificate time relative to two inclusive UTC bounds; DNS serial order using modulo 2^32, including the undefined half-distance; and canonical OpenSSH SHA-256 digest string comparison. No implicit current clock, network, automatic fact writes or findings. Four original courses and quick references explain evidence limitations and provide synthetic exercises. The DNS adapter example now shows a complete single-response envelope, not just an SOA line.

## Acceptance criteria (not run in Tauri)

- Open synthetic scenario `metadata-completeness`: the partial host should have exactly four new completeness matches, for HTTP, TLS, DNS and SSH on the recorded endpoints; the complete host should have none. Closed and hypothetical records must not create matches. Existing absence and evidence-review rules remain independent.
- Revise a partial record through the relevant adapter; the completeness match should disappear when all expected summary markers are present. The prior record remains in history. If a summary still omits fields, the completeness review must remain available, with its own evidence IDs and explanatory reasons.
- Verify the local pack loader rejects `metadataIncomplete` (bundled-only); normal packs remain compatible.
- Calculate certificate interval endpoints and reject invalid UTC dates; compare DNS serial 4294967295 to 0 and the half-range pair 0/2147483648; compare two canonical public fingerprints. No calculation should automatically change the investigation state.
- Verify normal frontend and Rust release compilation on the target workstation. Full functional reception remains open. Static marker-model checks are not execution of Rust.

## Scope and next decision

This addresses evidence quality and contextual course depth, not additional network collection, automatic CVE/CPE asset matching or executable Metasploit integration. No peripheral development. No automatic launch. Original excluded offensive automation remains explicitly undelivered; do not mark the overall métier complete.
