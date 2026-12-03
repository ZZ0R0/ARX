# WORKBENCH-06 — Backup and recovery

Native schema-v5 portable SQLite exports preserve IDs, full histories, graph records, imported artifacts, evidence, sessions and reference snapshots. The selected-workspace export copies only rows belonging to that workspace into a fresh canonical schema. A read transaction gives a consistent source snapshot even under concurrent writes. The output is verified before publishing. Linux creates output files with mode 0600 and managed directories with mode 0700. Publication uses a same-directory hard link and refuses replacement. No new dependency or migration is introduced.

CLI:

- `arx backup create FILE`: all workspaces.
- `arx backup export ID FILE`: a single workspace.
- `arx backup audit`: live database integrity.
- `arx backup verify FILE`: read-only standalone backup integrity.
- `arx backup recover FILE DEST`: reconstruct a fresh standalone database, never replace an existing file.

To use a recovered database, place it as `workbench.sqlite3` in a fresh ARX data directory and start ARX with a separate XDG_DATA_HOME. Do not copy over an active database. No merge or automatic in-place restoration. A backup captures imported scan artifacts verbatim (they may contain out-of-scope hosts from the original scan). Config and cache files are not included. Digest verification detects corruption, not authenticity. Backups are not encrypted; use protected storage. SQLite source schema must match v5. Filesystem must support hard links. Desktop provides managed export and audit, recovery is CLI only. No runtime validation required by development workflow.
