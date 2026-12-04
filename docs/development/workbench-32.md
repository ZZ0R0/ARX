# WB-32 — Unified search and local intake readiness

## Reception

Use the isolated profile from `scripts/acceptance_preview.py` and synthetic data only.

1. On Home, expand Local environment and select Check availability. The fixed executable names are checked in absolute PATH directories, without executing the tools or disclosing their paths. It is not a version check or a trust assessment.
2. Create the Intake walkthrough example, import `docs/examples/ingestion/synthetic-scan.xml`, and press Ctrl+K. Search for DNS or the address of either recorded machine. Open the corresponding result: the primary Investigation canvas should open with the recorded node selected, the associated machine filter and its inspector. Search for an archived fact to verify that the historical graph remains available. Search results use the coherent in-memory assessment; evidence metadata is queried separately. The selected node might be off-screen when a custom layout already exists; use the fit-view control.
3. Select a service on the map. Expand Observation notebook, then Summarize collected HTTP headers. Paste `docs/examples/ingestion/synthetic-http-headers.txt` (or use Load synthetic example). Prepare reviewed notes. Expect eight notes: HTTP status, media type, reported Content-Length and five header presence statements. The synthetic Set-Cookie value must not appear in the generated notes. Provide explicit source, then save or discard. No raw header block is submitted by this adapter, and the notes are not structured facts.
4. Try a concatenated response block, a body, a malformed header or a folded header. The parser rejects these inputs. It does not interpret HTTP policy effectiveness or guarantee that manually edited notes contain no sensitive content. Selected media types and numeric lengths are retained; review them before saving. Data is still ordinary plaintext mission content.
5. From the repository root, optionally run `python3 scripts/preflight_linux.py --json`. The output contains package metadata and basic library availability; missing optional tools do not block source compilation. `--strict` is opt-in. The script runs fixed local package queries only; no installation or network access.

## Limits

The HTTP adapter expects one complete textual header block, not a HAR file, HTTP/2 wire frames, a request or combined transfer trace. Header presence is not evidence that a policy is effective. The GUI checks presence only, and package versions may not describe the actual binary used. This is not a collector runner. No new rule, dependency or migration. The delivered source still requires local Rust/Tauri compilation and functional reception.
