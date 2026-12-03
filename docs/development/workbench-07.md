# ARX WORKBENCH-07 — Graph ergonomics and workspace navigation

From the ARX repository root:

```sh
unzip -o ~/Downloads/arx-workbench-07.zip -d ~/Downloads/ && python3 ~/Downloads/arx-workbench-07/apply.py .
```

Cumulative from WORKBENCH-01 (storage foundation required). The installer backs up replaced files outside the repository, installs npm dependencies, builds the frontend, formats Rust, compiles the release workspace, commits the known project paths and pushes. `--no-push` is optional. No clean-tree or HEAD gate; no runtime validation.

## Changes
- SQLite schema v6: graph positions and append-only previous entity revisions; optimistic revision checks; reversible archiving. Managed sessions retain their separate lifecycle. Existing relationships are never deleted on archive. New identity associations exclude archived identities.
- Canvas: persisted positions for hosts, services and graph entities, manual layout reset, text highlighting, archived-node visibility and revision inspector.
- Workspace search (Ctrl+K): hosts, services, entities, investigations, observations, findings and evidence metadata. Local current-workspace index; up to 60 hits. Keyboard navigation and record links.
- Collapsible navigation and inspector, adjustable inspector width, improved canvas selection styles.
- Backups: v6 includes both additional tables. v5 standalone backups remain readable/recoverable at their original schema version; the application migrates a restored v5 database on opening it.

## Limits
No runtime validation; no dependency changes beyond the cumulative installer. No cross-workspace search, no full-text index, no automatic graph layout engine, no persisted viewport or panel widths, no encryption. Entity kind/host associations remain immutable; managed sessions are handled through Sessions. A failed layout write is surfaced and the layout can be reloaded. No attack execution or automated exploitation is introduced.
