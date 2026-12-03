# FND-01 acceptance checklist

- `cargo fmt --all` completes.
- `npm run build:frontend` completes.
- `cargo build --workspace` updates the Cargo lockfile for direct dependencies.
- Debug locked and release locked builds complete without the duplicate profile warning.
- `arx --version` prints ARX 0.1.0; `arx doctor --json` emits schema 1.
- `arx doctor --unexpected` returns exit status 2.
- `make dev` shows native metadata; refresh returns the same contract.
- Review the diff, including the updated Cargo.lock, before committing.

Node 24 remains the declared project baseline. The bootstrap ran with Node 20; align it before future frontend dependency changes. No local compilation was performed in the artifact creation environment.
