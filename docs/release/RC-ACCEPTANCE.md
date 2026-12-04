# ARX Technical Preview — release acceptance

This document is a manual acceptance plan, not a record of passed tests. Build the actual desktop before checking any item. Use only a disposable synthetic mission and a fresh isolated data environment for destructive/recovery checks. Do not mark the application stable until failures have been fixed and results recorded.

## Build and installation

- [ ] Apply WB29 using `apply.py . --no-push` on a development checkout; verify the Rust workspace and frontend build both succeed.
- [ ] Launch the isolated development desktop (`python3 scripts/acceptance_preview.py`) and verify IPC, graph, course rendering, clipboard on explicit request, and that no CSP errors break functionality.
- [ ] Build Debian package with `npm run tauri --workspace apps/desktop -- build --bundles deb`; inspect output under `target/release/bundle/deb/` (or configured target directory).
- [ ] Install the resulting package in a disposable Debian/Kali VM; run through the same checks in the packaged WebView. Confirm startup offline after dependencies are installed. Record artifact SHA-256, OS, toolchain, commit and version. Do not reuse the development database for acceptance.

## Primary user journey

- [ ] Home: create mission, return home and reopen it. Verify the last mission resumes after restart.
- [ ] Examples: create Intake walkthrough; preview `docs/examples/ingestion/synthetic-scan.xml`, verify two registered hosts and five services; unknown host remains ignored. Import and inspect graph.
- [ ] Select DNS, add an observed domain `lab.example.test`; verify relevant recommendation and provenance, consult course, record investigation outcome.
- [ ] Import `synthetic-drift.json`; expect one new, three changed, two unchanged and one ignored endpoints. Verify stale preview is rejected after changing inventory. Inspect old/new service history and original artifact.
- [ ] Create Cross-machine evidence review; verify explicitly recorded relation between hosts. Verify homonymous entities on separate machines are not merged or treated as inferred access.
- [ ] Library: find a course by name/content, install the example review pack, check the rule appears without recompilation; import an official local ATT&CK STIX file and verify exact-ID search.
- [ ] Report: generate, redact synthetic sensitive text, save, reopen, export HTML and Markdown after explicit review. Check no private note body or passphrase appears in report or inventory export.

- [ ] Complete the session/permission stale-review and coherent snapshot walkthrough in `docs/development/workbench-23.md`.

## Private notes and backups

Use synthetic text only. Never test with an actual secret until this feature has been independently reviewed.

- [ ] Create a private note in one mission; save with a unique test passphrase. Confirm mismatch in initial confirmation is rejected; reopen with correct passphrase and reject an incorrect one.
- [ ] Lock, switch mission, restart app; verify plaintext is not visible until explicit unlock. Verify the five-minute editor lease discards unsaved edits and clears the view. Review unsaved-change prompt.
- [ ] Update and reopen; use two windows/processes to check stale revision rejection and rejection of a wrong passphrase on replacement.
- [ ] Create a second mission; verify note access does not cross the workspace boundary. Inspect a disposable backup: `private_notes` contains only metadata, salt, nonce and ciphertext. Other tables are intentionally plaintext.
- [ ] Create portable backup; verify via CLI `arx backup verify FILE`; recover to a **different** destination via `arx backup recover FILE DEST`; open the recovered database in a disposable environment. Verify note unlock with original passphrase. Check old v5/v6/v7 backup migration. Never overwrite the live DB.
- [ ] Corrupt one ciphertext byte in a disposable copy using SQLite, confirm decryption fails without overwriting. SQLite structural audit alone is not AEAD authentication.

## Release gate

All preceding checks plus compilation, packaging, security review and observed UX behavior are required before a stable release. This preview does not implement full database encryption, automated tool execution, comprehensive training coverage or fully native recommendation ranking. Do not claim exam approval or full ATT&CK/lab coverage. Record failures with exact logs and reproduction, not real secrets or sensitive client data. Freeze features when ready to stabilize.

- [ ] Complete the review queue and historical-outcome walkthrough in `docs/development/workbench-26.md`.

- [ ] Complete the concurrent review and observation notebook walkthrough in `docs/development/workbench-27.md`. Launch the actual packaged desktop in the isolated profile with `--binary` and record artifact hashes.

- [ ] Follow the catalog audit walkthrough in `docs/development/workbench-29.md`; verify the intentionally unclassified endpoint remains visible. Compare the library's active counts with the bundled source report when no local packs are enabled.
- [ ] Verify the actual packaged artifacts against the recorded unsigned manifest using `scripts/verify_release.py`; compare the checkout lockfiles when appropriate. Record native compilation and UI reception separately.
- [ ] Follow the WB32 reception procedure: search into the primary canvas, offline HTTP note preparation (including omitted cookie values), and local tool availability. Check actual native compilation separately from optional preflight results.
