# WORKBENCH-14 — Unified investigation preview

## Scope

- Main investigation page: Discoveries is a persistent-position graph of actual inventory and entities; Progression remains a derived task view. Both share the same Next Tasks list and inspector.
- Selecting a host filters its tasks; selecting an endpoint filters to its generic review and matching recommendations. Clearing the selection restores the queue. Select a recommendation to consult course, template and outcome controls.
- Machine metadata, manual service observations, entity capture, entity revisions and relationships can be edited without leaving the main page. Relationships are user-recorded, not inferred permissions.
- Native scan intake supports XML and a bounded subset of normal Nmap text output. It previews match decisions and endpoint metadata without writing, then imports the same source with an explicit confirmation. Both formats preserve the raw artifact and insert observations in a single transaction. Hosts must already exist in the assessment; unrecognized or ambiguous hosts are skipped.
- No new third-party dependencies, no new migration. The existing workspace storage and report logic are retained.

## Local walkthrough (no network)

1. Start ARX and choose `Intake walkthrough` under offline demos. It creates a new local assessment containing two registered TEST-NET-1 hosts, empty inventories and synthetic observations.
2. In `Investigation canvas`, open `Import scan`, choose `docs/examples/ingestion/synthetic-scan.xml` from the repository, and click `Preview parsed hosts`. Expect two matched blocks, one skipped block, six parsed endpoints overall. Import should store five observations.
3. Click the MAIL machine, then DNS (53/tcp). The task list should show the matching DNS recommendation; the domain parameter remains unresolved.
4. From the selected service, expand `Record discovery`. Choose `domain`, set `lab.example.test`, source `SIMULATED walkthrough`, confidence `observed`. Save. Select the DNS recommendation again; the binding should now include the recorded domain, and the synthetic template preview should be resolved. Do not execute it.
5. Select FTP and record an `identity` named `demo-reader` with synthetic provenance. Return to all suggestions, then select SMTP. The identity correlation review should become available on that machine. It is not evidence of valid authentication.
6. Select a review, record a synthetic result and attach a small synthetic text file as evidence. The Progression view reflects the outcome. Reopen the assessment to check persistence. Open Report Studio for the recorded material.
7. Optional: use a separate new Intake walkthrough assessment to repeat with `synthetic-scan.nmap`. Expect the same endpoints but the text VERSION column is kept together as a lower-fidelity raw product/banner observation; exact version remains unknown. Do not import older output over newer verified fingerprints without reviewing it.

These are acceptance steps for the local preview, not claimed executed end-to-end by the delivery environment. Only existing diagnostic templates are available. No external tools are launched.

## Known limitations / remaining roadmap

- Rust compilation and Tauri runtime must be validated on the target machine. No cargo toolchain or complete frontend dependencies were available in the delivery environment.
- The two graph modes are distinct projections, sharing data but not a single combined graph. Fact selection is local to the main canvas. No full filter by confidence/type yet.
- The console parser recognizes standard report and port-table headers only; it does not parse NSE scripts, hostname-only reports, arbitrary logs, or infer exact versions. The preview is read-only and the import rechecks the registered scope; a concurrent edit could change matching. The current projection uses the latest observation, not a conflict-resolution model.
- The evaluator still runs in TypeScript. Rules remain build-time packs, mostly documentary. Native engine, runtime pack loader, broader acquisition adapters, secure vault, professional reporting and release validation remain in the roadmap. Exam compatibility is not established.
