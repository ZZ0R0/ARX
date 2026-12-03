# ARX

ARX is an offline-first, human-driven penetration testing workbench.

It provides a structured environment for managing authorized security
assessments, collecting observations, organizing technical knowledge,
documenting evidence, and producing professional reports.

## Design principles

- Human-in-the-loop workflows.
- Deterministic behavior.
- No artificial intelligence.
- No mandatory cloud services.
- Local-first data storage.
- Explainable contextual information.
- Evidence provenance and traceability.
- Modular and extensible architecture.
- Explicit user control.

## Technology

- Rust
- Tauri 2
- React
- TypeScript
- Vite

## Repository

- `apps/desktop`: desktop application.
- `apps/cli`: command-line interface.
- `crates/contracts`: shared public contracts.
- `crates/core`: framework-independent application core.
- `knowledge`: versioned technical knowledge.
- `docs`: specifications and architecture documentation.

## Development

Install frontend dependencies:

    npm ci

Run the desktop application:

    npm run dev

Build the Rust workspace:

    cargo build --workspace --locked

Run the command-line application:

    cargo run --package arx-cli

## Status

Initial development. Not yet production-ready.

Compatibility with certification examination rules has not been validated.
