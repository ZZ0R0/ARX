# WB-49 — Documentary value validation and historical comparison

## Business workflow

The four existing completeness rules now require unique supported summary clauses and valid documentary value shapes. A malformed status, date, digest, numeric field or repeated clause remains unresolved. Certificate bounds are compared after UTC millisecond normalization. No change to the typed fact association or the local pack format. Rules remain scoped to observed/confirmed nonarchived records on the exact endpoint. This is not a check of vulnerability, configuration effectiveness or source authenticity.

In the investigation inspector or a typed fact inspector, expand Compare earlier metadata revision. Select the current record if multiple are shown, explicitly load earlier revisions, choose an observed/confirmed nonarchived revision, and confirm the two capture contexts are comparable. The comparison displays recognized fields, earlier/current values, and equal/different/unresolved counts. Missing, invalid or duplicated values are unresolved, not equal. The current record ID, revision and both sources are shown. DNS serial comparison is string/numeric equality only; use the existing calculator for RFC 1982 ordering. The UI never writes a finding or changes an investigation result automatically.

## Reception criteria (not run in Tauri)

- Load the existing metadata-completeness scenario. The partial and invalid-values machines must match the corresponding four completeness rules. The complete machine must not. Closed and hypothetical observations must not satisfy a completeness rule.
- Import and revise a typed record through the existing adapter. Compare the earlier revision from its fact inspector and matching Next Step. Verify both sources and the changed field. Editing or selecting a different revision clears the comparability confirmation.
- Malformed dates, inverted bounds, duplicate clauses, invalid fingerprints and unsigned 32-bit overflows must remain unresolved. No automatic finding or result write.
- Compile and receive on the target workstation. TypeScript comparison module was strictly compiled and 19 assertions run on synthetic summaries; the native evaluator and full frontend have not been compiled here.

## Remaining business scope

No new collector or command renderer in this delivery. No automatic exploitation, exploit-oriented target matching or targeted dictionary recommendation. Existing business criteria remain open; no automatic launch or peripheral changes.
