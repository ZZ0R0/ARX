# WORKBENCH-43 — Repeatable evidence acquisition

## Why
The typed metadata intake previously accepted only new facts or exact duplicates. A new measurement, including identical measured fields with updated provenance, collided with the one-current-record-per-endpoint/type convention. Users had to leave the acquisition flow, find the old entity and manually copy its replacement.

## Implementation
- Every typed intake preview includes the matching current records, with identity, revision, label, confidence, notes and source. Generic batches retain their existing non-overwrite policy.
- A single unambiguous conflict can be revised only after explicit comparison and confirmation. `revise_fact_batch` checks the workspace event, host, endpoint, metadata kind, selected entity ID and revision in one IMMEDIATE transaction. It inserts the exact prior revision, updates the current entity without changing its scope or identity, and emits an entity revision event. Duplicate records and ambiguous matches do not permit replacement.
- New acquisition resets provenance rather than reusing a previous source. Drafts can be discarded. Both gap and evidence-review rules open the corresponding adapter. The graph and workflow refresh through the existing assessment refresh path; rule signatures include the scoped entity revision.
- Four protocol evidence courses and their quick references now explain repeat measurement, comparison, and interpretation limits. No new rule IDs, migrations, command renderers or dependencies.

## Reception (manual, after local compilation)
1. Create a synthetic mission, register two machines and multiple endpoints. Import a synthetic HTTP excerpt from the inspector, record source A, and save. Record a conclusion for the corresponding review.
2. Reopen that review and import a different excerpt with source B. Check the preview includes both the old and new records. Confirm replacement. Verify the same entity ID and endpoint, incremented revision, previous notes in revision history, and re-review status for dependent conclusions.
3. Repeat with exactly the same summary and source: duplicate, no mutation. Open a preview and modify the assessment elsewhere: stale preview must reject the revision. Confirm other endpoints are unchanged. Repeat for TLS, DNS and SSH evidence using supplied fixtures.
4. Check generic TSV conflicts still cannot overwrite records. Multiple existing typed records require manual resolution; no automatic merge.

No network operation is initiated by revision. Metadata remains descriptive, and a changed summary is not a vulnerability finding. Rust/Tauri compilation and this manual reception were not performed in the delivery environment.
