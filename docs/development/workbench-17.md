# WORKBENCH-17 — Persistent Report Studio

This delivery follows the calm UX revision. It implements the remaining persistent-draft part of RPT16-07; it does not mark RC17 or V1 as complete.

## Usage

Open a mission, choose Report, generate the draft, select sections and edit. Save draft persists the title, generated source, editable body, excluded section indexes and revision. Reopening the report retrieves that mission's draft. Reload discards unsaved edits after confirmation. A competing writer cannot silently replace a saved revision. Application navigation warns about unsaved edits; native window close behavior depends on WebView support. Save explicitly before quitting.

Redact exact text replaces literal matches in the editable report and title with `[REDACTED]`. It is not secret discovery or encryption. It does not erase source records, saved generated source, SQLite history, previous backups or previous exports. Encoded or differently formatted matches require manual inspection. Regeneration or changes to selected sections may restore original text; the UI invalidates review approval and requests confirmation before discarding manual edits. Review approval is not saved across reopen.

## Data compatibility

SQLite migration 7 introduces `report_drafts` with one row per workspace. The backend checks workspace existence, bounds each text field to 8 MiB, checks title and exclusion indexes, and serializes writers using an immediate transaction with a revision precondition. Portable backup includes drafts; v5/v6 backups remain supported. Restoring a historical backup to a new file does not create missing drafts; opening the restored database applies normal migrations.

## Limits

No encryption, PDF or DOCX engine, automatic secret detection or full application validation. Existing HTML/Markdown exports remain local. The draft's source may contain sensitive text; do not enter real secrets. The report renderer remains a limited Markdown renderer.
