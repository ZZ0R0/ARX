# WORKBENCH-01

Cumulative functional milestone: FND-02 + FND-03 + initial FND-04, UI-01, INV-01, IMP-01, GRP-01 and RPT-01.

## Persistence

The shared local SQLite database is `$XDG_DATA_HOME/arx/workbench.sqlite3` (fallback `~/.local/share/arx`). It lives in the runtime's private data directory. All workspace-owned records are scoped by workspace ID; composite foreign keys prevent cross-workspace host references. SQLite uses foreign key enforcement, WAL, FULL synchronous and a 5-second busy timeout. Schema version 1 is installed transactionally. Unknown schema versions are rejected. Workspaces are logical partitions in one database, not independently encrypted stores. No secrets vault yet; do not enter credentials or sensitive production data. Back up only using a consistent SQLite snapshot, or close all ARX processes before copying the database and any remaining WAL file.

## Inventory

Manual IPv4/IPv6 registration establishes the explicit host inventory. Host labels and OS are user-entered. Service observations are append-only; current view reflects the last recorded observation per endpoint, not a confirmed live state. Unseen ports are not assumed closed. Observations and findings are manually recorded. Event log is appended in the same transaction as each mutation. UI shows the last 500 events. No edit/delete for findings or observations yet.

## Nmap XML

Only existing, unambiguous in-scope addresses update inventory. An XML file can include out-of-scope addresses; raw XML is retained as a local artifact if at least one host matches, but these addresses are not imported as inventory. Use scoped input files only. Limit: 8 MiB UTF-8, 200,000 XML nodes, 4,096 host records, 50,000 port records. No external entities, no external process or network invocation. A standard bare Nmap DOCTYPE is accepted, other DTD declarations rejected. Only explicit port entries are read; aggregate extraports and OS fingerprint guesses are not imported. Repeated imports append new observations. This is intentionally not an automatic vulnerability scanner.

## UI and reporting

Three-column workbench, workspace selection, host inspector, inventory, static topology projection, manually validated findings, event timeline, Markdown report draft. The topology is not yet a drag-and-drop graph editor. Export via CLI stdout (or copy/select Markdown in desktop). Findings are never generated from fingerprints; report is a draft for manual review and sensitive data redaction. No PDF/DOCX, binary evidence attachments, CVSS calculator, or exam policy profile yet.

## Validation

Build frontend and Rust workspace (including locked and release profiles), then create a disposable lab workspace, register a host, import a saved XML file and reopen ARX to verify persistence. Verify CLI lists the same workspace. No certification eligibility claim.

## Contextual review preview

The Rust backend derives a small read-only review queue from missing OS, service metadata and notes. Items disappear when their factual prerequisites are satisfied. This is a data-quality projection, not the general knowledge-pack engine or an attack recommendation catalog. References are documentation labels, not active tool execution.
