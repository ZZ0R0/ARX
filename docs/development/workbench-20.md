# WORKBENCH-20 — Consolidated inventory workflow

This delivery groups interchange, source review, optimistic import consistency, local access controls and documentation improvements. No new crate dependencies or SQLite migration.

## User walkthrough (offline)

1. Open Examples → Intake walkthrough. This creates a separate synthetic mission with two registered machines.
2. In Investigation → Import scan, select `docs/examples/ingestion/synthetic-scan.xml`. Preview and import. Expected: five endpoints for two registered hosts, one skipped report block.
3. Import `docs/examples/ingestion/synthetic-drift.json`. Expected preview: 1 new, 3 changed, 2 unchanged, 1 skipped endpoint. DNS and HTTPS change version, SSH is explicitly closed, TCP 8443 is new. Missing endpoints do not imply closure.
4. Confirm the import. Select DNS or SSH on the canvas → Observation history → Load history → View original input. The original source includes its SHA-256 digest calculated from the retained UTF-8 input; this is not a trusted external signature.
5. In Import scan → Import history & inventory exchange, load import history. Inspect an artifact or explicitly copy current inventory JSON. The compact JSON can be imported into another mission after registering the addresses in scope.
6. Repeat in a fresh mission using `synthetic-drift.tsv` instead of JSON. Both fixtures describe the same seven endpoints.
7. Optional concurrency check: preview an import, update a machine from a second application/CLI instance, then confirm. The stale preview must be refused; preview again to accept the current revision.

## Formats and extension contract

| Format | Identifier | Semantics |
|---|---|---|
| Nmap XML | xml | Structured port metadata, product and version fields. |
| Nmap normal output | text | The complete free-form VERSION column is kept in product; version remains unknown. |
| ARX inventory JSON | json | `schemas/inventory-v1.schema.json`; one literal address per host and typed endpoints. |
| ARX inventory TSV | tsv | Exact header `address\ttransport\tport\tstate\tname\tproduct\tversion`; seven fields, literal tabs, no quoting or escaping. Empty metadata is allowed. |

JSON/TSV adapters reject duplicates, invalid IPs, unknown fields (JSON), invalid states and excessive sizes. They accept up to 4096 hosts, 50000 endpoints and 8 MiB UTF-8; metadata fields are limited to 512 UTF-8 bytes and cannot include control characters. Nmap adapters retain their existing handling of duplicates. Arbitrary JSON, CSV, Masscan or third-party text is not automatically recognized. For integrations, convert existing approved inventory results into this interchange format; adapters are data only. No shell is invoked.

All formats share `Store::import_scan_checked` and the existing transactional store. Desktop previews return previous service values from the same SQLite snapshot, the workspace's latest event ID and a digest over the format and input. The commit checks the input digest and latest event inside an IMMEDIATE transaction before writing. This guards the preview against normal app mutations that emit events; it is not a security token, and direct database edits or restoring/replacing the DB outside ARX are unsupported during operation. CLI imports are explicit single-step transactions without preview tokens.

`inventory_artifacts` paginates 50 metadata rows by descending ID. `inventory_artifact` reads a single workspace-scoped input, bounded to 8 MiB. The UI renders at most 65,536 characters as plain text and offers explicitly confirmed copying of the entire original. The original can contain data for skipped hosts; skipped hosts are not promoted into inventory. Review confidential content before copying it.

`inventory_export` emits only current addresses and endpoint values. It validates the compact JSON against the same adapter contract. It omits host labels, OS, provenance, observations, relations, credentials, history and evidence. Use the existing backup mechanism for full-fidelity migration. No empty or oversized inventory export is provided.

## Local protection

On Linux, storage requires a private data directory (no group/other access), creates the initial DB file with mode 0600, checks existing database/SQLite sidecars at startup for regular files and single links, and restricts their permissions to 0600. It refuses to open missing database paths after initial creation. This is OS access control, not encryption, and assumes a private directory controlled by the local account. It is not a defense against root, a compromised account or concurrent malicious filesystem changes. Existing backups and exports are not retroactively modified. Clipboard content is outside ARX control. Do not retain real secrets in ARX until encryption and lifecycle handling are implemented.

## CLI

From the built repository, `arx import inventory WORKSPACE_ID json FILE` or `arx import inventory WORKSPACE_ID tsv FILE` imports existing results into a registered inventory. `arx inventory export WORKSPACE_ID` writes compact JSON to stdout; `arx inventory artifacts WORKSPACE_ID` lists the first page of source metadata. No network activity is initiated.

## Documentation and release status

The remaining thirteen introductory review lessons and their quick references have been expanded with original conceptual explanations, synthetic examples and evidence checklists. Rule revision metadata is bumped for those entries. This completes an expanded first pass over the existing 25 topics, not a complete curriculum or expanded recommendation coverage. Existing rule matching semantics are unchanged.

No new migration. Compiler/runtime acceptance must be performed on the user's Linux environment. Vault encryption, broad rule coverage, authorized collector integrations, native packaging and end-to-end release acceptance remain open. Prioritize a consolidated RC and compilation feedback over adding more isolated panels.
