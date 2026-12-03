# WORKBENCH-19 — Inventory Review

## Purpose

Make the existing append-only service inventory auditable from the main canvas. Preserve the calm interface by loading history only on request.

## Data contract

`service_history(workspaceId, hostId, transport, port, before)` returns `entries` and `next_before`. Each entry contains the recorded endpoint fingerprint, state, source, timestamp, observation ID and optional artifact metadata. A null cursor requests the newest page; a returned non-null cursor requests strictly older IDs. The server checks workspace/host membership and filters artifacts by workspace. Raw scan content is not returned.

The existing `service_history` SQLite index supports ordered endpoint lookups. No schema migration is necessary. A changed value is only a difference between observations, not proof of a vulnerability or compromise. The current projection continues to use the latest recorded row. History is not used to derive additional operational recommendations.

## User walkthrough (synthetic only)

1. Open Intake walkthrough and preview `docs/examples/ingestion/synthetic-scan.xml`.
2. Import registered hosts; preview the same file again. The same values should now be labelled unchanged, subject to other edits.
3. Select an imported service in Discoveries and open Observation history. Load the newest page.
4. Change the product or version manually, save, then load history again. Both observations should be visible with their source and differences.
5. Reopen the import preview. Differences against the displayed snapshot should be shown before committing. A missing endpoint is not inferred closed.

## Limits

The preview is advisory and does not lock the database between preview and import. Multiple rows for an endpoint are recorded in input order. Existing snapshots, native rule selection, and report behavior are unchanged. No Rust toolchain is installed in the delivery environment, so full compilation and local UI acceptance are still required.
