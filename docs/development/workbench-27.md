# WORKBENCH-27 — Transactional reviews and observation capture

## Review continuity

The canvas rechecks the selected step against a fresh coherent assessment and the current rule projection. It rejects a changed marker, state, task or previous task. The new `save_review_checked` IPC stores the outcome in one `BEGIN IMMEDIATE` transaction, guarded by the latest mission event ID. The new task and its outcome are inserted together; existing records are scoped to the mission and host. No schema migration.

This guards event-recorded database changes between the read and write, not arbitrary external SQLite edits or edits to local pack files. Rules are still projected in TypeScript after native matching; this is not native enforcement of all rule semantics. Existing general investigation edit APIs remain available, and evidence attachment is not part of this atomic operation. A failed attachment can leave a newly planned review. Notes use a UTF-8 byte limit compatible with the storage contract.

## Observation notebook

Select a machine or service on the Discoveries canvas, open Observation notebook, specify a source, enter a note (or select one observation per line), then save. For batch mode, blank lines are discarded and the maximum is 100 nonempty entries of 4 KiB each. Source is limited to 512 UTF-8 bytes including the optional service prefix. One native transaction stores every note and one event. The history lists machine notes with text search and 20 items per page; it reads the existing snapshot, not an unbounded new query. These are plain text records, not automatically trusted structured entities. Use Add discovery for structured facts and record their evidence independently. Notes are not encrypted; use synthetic data for reception.

## Local reception walkthrough

1. Open a synthetic mission in an isolated profile. On a machine, save three notes using batch mode and a shared source, then search for one of them. Switch to another machine and confirm the list does not contain those notes. Reopen the original mission and confirm persistence.
2. Enter 101 lines or a single line above 4 KiB; the UI must refuse the save. Native validation must independently reject invalid batches. No partial notes should be written.
3. Open an available review, enter a result, and change its context from a second instance using the same disposable profile. The first instance must not silently overwrite a different recorded result or commit on an outdated event watermark. Reopen the review and explicitly save on the new context. Record the observed behavior; a race between check and commit is protected by the SQLite transaction, not by the frontend.
4. Check a fresh review is created with its result, not left planned after a successful outcome save. Reopening historical outcomes must preserve the behavior documented for WB26.
5. Build the Debian package locally, and follow `docs/release/LINUX.md` to launch the installed desktop without Vite and record local build metadata.

This is a manual acceptance plan, not a claim of passing desktop tests. Do not use real secrets. Remaining: full Rust/Tauri compilation, packaged runtime acceptance, independent security review, integrated collectors and broader curriculum.
