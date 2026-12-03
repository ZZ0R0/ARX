# WORKBENCH-03

Cumulative with WORKBENCH-02: fixes ES2020 compatibility (`replace(/_/g, " ")`).

SQLite schema 3 adds workspace-local reference packs and immutable evidence bytes. Imports replace a pack atomically; failures roll back. SHA-256 is calculated on original bytes. Evidence is associated with a host and/or investigation; foreign keys and workspace predicates isolate records. Evidence size is limited to 4 MiB per file; catalog inputs to 64 MiB. No encryption or authenticity signature is implemented. Do not store sensitive production data before encryption and access-control review.

## Reference library

The Library view imports local JSON in ARX pack format (schema 1), or an Enterprise MITRE ATT&CK STIX bundle. The latter indexes active attack-pattern records with their IDs, names, descriptions, phase/platform tags and reference URLs. It does not import relationship objects, groups, mitigations, or build an attack-path engine. Revision is the latest modification timestamp of imported active objects, not a verified official release number. No online fetch or command execution is implemented. The bundled example lives at `knowledge/packs/assessment-basics.json`; import explicitly. Search is case-insensitive ASCII substring matching over title, ID, category and serialized tags, with 50 results per page. Imported content is displayed as plain text.

## Evidence

The Evidence view records attachments with optional host/investigation, notes and checksum. Verify integrity reads original bytes and recomputes the digest. CLI export creates a new file, refuses overwrite. Reports include evidence IDs, digest, size and investigation ID; no binary content embedded. Existing reports retain inventory, graph and findings.

## Development

Run apply.py at the root. It accepts dirty worktrees and backs up replaced files outside the repository. It installs npm dependencies, builds frontend, formats Rust, builds release, commits known source paths and pushes. No runtime execution. On build failure, edits are retained for repair. `--no-push` is optional. Database migration is applied only when the application opens storage, not during compilation.
