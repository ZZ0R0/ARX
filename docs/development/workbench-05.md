# WORKBENCH-05 — Reference catalog and investigation workflow

## Scope

- 55 bundled reference entries in `knowledge/packs/reference-catalog.json`.
- Install/update the built-in pack from Library or `arx knowledge builtin ID`.
- Filter installed entries by pack, category, exact tag or free text, using bounded pages.
- Use observed open service names as optional exact tag filters; a matching tag is a reference association, not confirmation of a product or vulnerability.
- Plan a reference review explicitly for a host or workspace. The backend checks the expected pack digest and records the actual revision, entry title, reference and body in the same transaction as the journal record.
- Repeated planning of the same host/entry/digest returns the existing investigation ID; after an update to a pack, a new review can be recorded.
- Historical reference rows remain independent of imported pack replacement. Reports include the pinned metadata; the saved body remains in SQLite.
- The journal supports host, status and text filters. Selecting a service or associated entity in the graph updates the host inspector.

## Persistence

Schema 5 adds `investigation_references` and its workspace/host/digest uniqueness index. Migration uses the existing transactional startup flow. Existing manually authored investigations have no reference row. Graph snapshot schema 1 adds an optional `reference` property.

## Limits

The content is a curated introductory catalog, not exhaustive coverage of security techniques. No active execution, no credential storage changes, no automatic finding creation. SQLite remains unencrypted. Search uses bounded results and SQLite text matching, not FTS. Reference snapshots are stored but their historical body is not exposed by a separate UI reader yet. Reference filtering relies on the recorded service name, not port numbers.
