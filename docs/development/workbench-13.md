# WORKBENCH-13 — Knowledge Foundation

- Externalized 25 existing review rules to `knowledge/review/rules/*.json` without changing their identifiers or semantic revisions.
- Added matching course and cheatsheet Markdown documents and rendered them in the existing advice inspector.
- Replaced hardcoded demo construction with a generic, validated JSON loader for five offline initial-state scenarios.
- Added Nmap XML paste alongside existing file input and exposed additional structured discovery types and confidence choices.
- Added ROADMAP.md, architecture and authoring guide.

No new runtime dependencies, no new migration, no general executable templates. The previous `review-pack.ts` may remain unreferenced in existing checkouts. Build-time glob loading requires rebuilding after changes. Demo creation uses existing multi-call IPC and is not atomic; partial synthetic workspaces may remain on error. Documentation-only changes require an explicit rule revision bump.
