# WB-30 — Structured fact intake

## Goal
Reduce repetitive manual entry while preserving human review, host scope and provenance. Local files and pasted content contain descriptive observations only; no tool is executed and no access is inferred.

## Contract
Open a registered machine or service in Investigation → Discoveries, then expand **Import structured discoveries**. Enter a common provenance string and paste TSV or select a UTF-8 file. Each nonempty line has exactly four columns, without a header: `kind`, `label`, `confidence`, `notes` (empty notes require the final tab). The allowed descriptive kinds are identity, group, domain, application, share, file, configuration, network and other. Session and privilege records require their dedicated workflows. Confidence is observed, confirmed or hypothesis. Max 100 rows, 256 KiB raw input, 200 UTF-8 bytes per label, 2048 bytes per note/source. All values are trimmed. Labels are compared exactly, including case. Service selection adds a provenance prefix, not a new structural service-to-entity edge.

Rust performs the same parsing and classification for preview and commit. Existing active facts with the same host, kind and label must agree in confidence, notes and provenance to be treated as exact duplicates. Exact duplicates inside the batch are also skipped. Any disagreement blocks the whole batch; existing facts must be revised explicitly or excluded. Archived facts are not matched. A successful import appends ordinary graph entities and journal events in a single immediate SQLite transaction. Preview returns the latest workspace event ID, and import rejects a changed revision. The application reruns the classifier, it does not trust the frontend counters. No schema migration.

## Manual reception with synthetic data
1. Open a demo mission; select a machine without an entity named `Example portal` or `Transport policy`.
2. Expand Import structured discoveries, set source to `WB30 fixture`, load `docs/examples/ingestion/reviewed-facts.tsv`.
3. Preview: 3 new, 1 exact repetition, 0 conflicts. Confirm. Observe three new graph facts; a hypothetical domain remains hypothetical.
4. Repeat with the same source and selected machine/service: 0 new, 4 duplicates, 0 conflicts. Nothing to import.
5. Load `reviewed-facts-conflict.tsv` with the same source: 1 conflict, 1 new. Commit is blocked; no new fact should appear.
6. Revise the portal from the fact inspector and open Revision history. Check the original label, confidence, notes and provenance.
7. Optional concurrency reception: preview then change the same mission in another instance. Commit must refuse the stale event revision. Use a disposable acceptance profile, not a production mission.

## Limits
No semantic deduplication (case differences, aliases and synonyms remain separate), no automatic merge, no evidence file attachment for this batch, no typed service edge. Other existing individual-entry APIs retain their previous semantics. Native compilation and GUI reception remain required. Revision history loads the existing native list and paginates presentation only. 
