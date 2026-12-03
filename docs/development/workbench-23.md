# WB23 — Consistent assessment and release acceptance

## Implementation

- `Store::assessment_snapshot` reads inventory, graph and recorded access data within one SQLite read transaction. No schema change. The original APIs remain available for other consumers. `assessment_snapshot` is exposed over IPC and `arx workspace assessment ID`.
- The desktop replaces its assessment state as one object. Out-of-order refreshes are rejected by a generation counter. A failed refresh retains the last complete view and disables canvas mutations until retry. This is not a transaction spanning human interaction or task submission; another process may change the state between review and save.
- Access review signatures now incorporate the actual recorded session and permissions. Closed access records remain visible as historical records. A hypothesis cannot be linked as an identity when creating an access record. No actual access or authorization is inferred.
- Report generation takes inventory, graph, evidence metadata and recorded access context from a single read transaction, in both desktop and CLI. The export draft remains a separate manually reviewed snapshot. No private notes are read.
- The fact projection indexes hosts and their facts once, the progress canvas is projected only when selected, and investigation histories are grouped by host. These are source-level optimizations, not measured performance guarantees.

## Local acceptance

From the repository root, apply the archive using `--acceptance --no-push` to build and start a fresh disposable profile. Use the printed resume command to check persistence across restarts. The four XDG paths for ARX data/config/state/cache point to private directories under the new profile. No real data is copied; the profile remains on disk after exit. This is data separation, not a VM or security sandbox. Do not enter real credentials or client data. The normal `--launch` option still uses the normal profile.

1. Create **Internal Windows lab** through Home > Try an example. Select its access context on the canvas and inspect recorded permission observations.
2. In Progress, select the access review, record a synthetic result and mark reviewed. Use More tools > Access contexts to record a new synthetic permission observation. Return to Progress: the old access review should be stale. Review it again, close the recorded session and verify that the node shows a closed record and the review is stale again. This is only a local record, not a live session.
3. Run **Intake walkthrough** with `docs/examples/ingestion/synthetic-scan.xml` then `synthetic-drift.json`. Check the expected import counts and original sources. Return to the home page and resume both missions.
4. Generate the report and compare its content with the recorded inventory, graph, evidence references and access record. Confirm the closed status is included and that private notes are absent.
5. Close the app and resume the isolated profile. Verify persistence. Complete `docs/release/RC-ACCEPTANCE.md` before declaring V1 stable.

## Outstanding gates

Full Cargo/Tauri compile, local WebView behavior, packaging and independent review of encrypted notes are not verified by this archive. There is no new collector or automated offensive workflow. The knowledge catalog remains 37 rules, eight synthetic scenarios; native ranking, curriculum breadth, additional ingestion and runtime scalability remain open.
