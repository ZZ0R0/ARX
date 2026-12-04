# WB26 — Review continuity and visible blockers

## Scope

The existing graph remains the primary view. The default queue shows three available reviews; expand it to search and switch between Available, Blocked and Reviewed. The counts represent current non-automatic steps in the selected machine/endpoint, before the text and type filters. Reviewed includes explicitly skipped steps, not observed inventory nodes. An in-progress review is shown first, then stale, inconclusive, planned and ready reviews. The existing information-priority score orders each bucket, not exploitation impact. The list is derived from the same immutable assessment projection; it is not an independent persistent task system.

## Consistency

For a step, only the most recent investigation with the matching step prefix can be active. A historical outcome may not silently reactivate after a newer review was created for a different context. A previous outcome is visible under Previous review, and its journal record is retained. Blank completed or skipped outcomes become inconclusive. The machine triage signature now includes finding ID, title, severity, evidence and remediation. Existing triage/report reviews may become stale once. No hash format migration; the existing short non-cryptographic change token is retained and is not an integrity proof. The frontend fresh-read check is still not an atomic compare-and-swap with the backend write. The UI disables diagnostic copy while a step is blocked, busy or the snapshot is stale; this is a UX guard, not a security boundary.

## Manual acceptance (not executed in the desktop here)

1. Start the isolated preview, select Intake walkthrough and import its fixture. Open Show all. Switch between Available, Blocked and Reviewed, search by host, protocol or rule ID, and change the selected machine. Counts must reflect scope and automatic nodes must not be listed as reviews.
2. Open a blocked step and use its prerequisite buttons. The inspector must navigate to that step without retaining an unrelated discovery selection. Complete a review with a synthetic outcome; its row must move to Reviewed. Resume an in-progress review and verify it appears first.
3. Complete a synthetic service review, alter its version, save a new review, then restore the original version. The first historical result must not become the current result. The previous review remains accessible in the inspector and in the investigation journal. A skipped review without a reason must not be treated as closed.
4. Complete all current machine reviews, then its triage. If a new finding or altered finding content is present, triage must be stale and delivery blocked until re-review. If the UI does not expose editing findings, use a new synthetic finding instead.
5. Close the inspector and change machine; filters must reset. Check both the development and packaged desktop for focus, overflow, and stale-data controls.

## Remaining release blockers

Native Rust/Tauri compilation, local desktop/package acceptance, independent review of encrypted notes, curriculum and collector coverage. No new rule catalog, network execution, database migration or dependency is introduced. This is not a stable release.
