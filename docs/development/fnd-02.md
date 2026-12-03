# FND-02 — Application runtime

Baseline: f31affe. Build frontend, then refresh Cargo.lock with cargo build.

Acceptance checks on the target machine:

- `arx doctor --json` preserves the FND-01 schema.
- `arx runtime info --json` returns runtime schema 1 and status ready.
- Default XDG directories are created, with private application directories.
- A valid optional configuration changes the reported source and log level.
- An invalid or unsupported configuration causes a nonzero CLI exit and a
  visible desktop startup error. Restart desktop after fixing configuration.
- Tauri refresh reads both native snapshots. No external tools are executed.

Next: FND-03, SQLite persistence, migration handling and transactional journal.
