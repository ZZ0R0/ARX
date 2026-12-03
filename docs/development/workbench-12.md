# ARX WORKBENCH-12 — Knowledge catalog expansion

Cumulative update based on WORKBENCH-11, requiring WORKBENCH-01 storage. Apply with `python3 ~/Downloads/arx-workbench-12/apply.py .` from the repository root. The installer backs up replaced files, installs dependencies, builds the frontend, formats and builds Rust release, then commits scoped files and pushes (optional `--no-push`). No clean-tree gate, no application launch. No new dependencies or database migrations.

## Changes

- 25 rules total: 9 original, 12 additional protocol/configuration reviews, 4 observation-dependent resource reviews.
- Compiled, separate review pack with stable rule IDs and per-pack revisions. Existing rules retain their prior revision. Duplicate rule IDs and malformed metadata are rejected.
- Normalize explicit scanner aliases without using a port as a protocol inference. Resource-dependent rules require an active observed/confirmed same-host entity of a specified kind; bindings preserve provenance. A resource co-located with a service is not proof of a relationship or access.
- Queue filters: all available, context recommendations, missing parameters, documentation reviews. Existing parameterized diagnostic templates remain unchanged in purpose.
- Fourth offline demonstration: two synthetic machines, SMB and NFS, one observed resource and one hypothesis. The observed-resource rule appears only for the first machine. Changing the second entity to observed with appropriate evidence enables its own resource review. No network activity occurs.

## Validation and limits

The pure TypeScript engine was strictly typechecked using the original contracts plus an ambient Tauri IPC declaration. In-memory assertions covered 25 rule IDs, alias recognition, same-host isolation, activation on observed resource, exclusion of hypotheses and archives, revision invalidation, and closed service removal. The entire cumulative frontend was transpiled for syntax. The full npm build, Rust compilation and Tauri runtime remain local. The catalog contains original review and educational material, not HTB course reproductions. New rules are documentation/evidence reviews, not exploitation or credential-guessing procedures. The engine is still a TypeScript projection, not a native Rust rule engine, and does not import arbitrary executable templates or correlate access across hosts. No new secret-storage or encryption capability is provided.
