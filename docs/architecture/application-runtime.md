# Application runtime (FND-02)

The runtime is an owned, process-local service shared by CLI and Tauri. The
adapters initialize logging once; the library constructor does not install a
process-global subscriber. Desktop stores either the initialized runtime or its
startup error in managed state, so a failed startup remains visible rather than
silently reverting to defaults. Restart after correcting errors. The CLI exits
nonzero on runtime initialization failure. Foundation diagnostics remain unchanged.

## Linux paths

- `$XDG_CONFIG_HOME/arx` (default `~/.config/arx`): `runtime.json`.
- `$XDG_DATA_HOME/arx` (default `~/.local/share/arx`): durable data.
- `workspaces` below the data directory: future mission storage.
- `$XDG_STATE_HOME/arx` (default `~/.local/state/arx`): future operational state.
- `$XDG_CACHE_HOME/arx` (default `~/.cache/arx`): regenerable data.

Relative or empty XDG values are ignored; an absolute HOME is required when
using defaults. Non-UTF-8 paths are rejected rather than lossy-converted at IPC.
ARX creates directories with mode 0700 (subject to umask), rejects final
symlinks and existing directories granting group/other permissions, and never
silently chmods existing directories. Parents are trusted local configuration;
this is not a race-resistant sandbox or an ownership/ACL audit. No secrets or
mission data are written. Creation can leave empty directories on failure.
Other operating systems are explicitly unsupported by this runtime increment.

## Configuration

`runtime.json` is optional, never automatically created or rewritten. Example:

```json
{"schema_version": 1, "log_level": "info"}
```

Supported levels: error, warn, info, debug. Invalid configuration, unknown fields,
unsupported schema, non-regular file or input larger than 64 KiB fail startup.
Configuration is read once per process; no live reload. Logs are JSON events
on stderr, with no path or secret fields. There is no persistent log sink yet.

## Lifecycle and contracts

Open -> paths prepared -> configuration loaded -> runtime owned by adapter ->
logging initialized -> diagnostic snapshots -> drop. Uptime is process-local
runtime elapsed time, not machine uptime. The ready status describes successful
initialization, not a filesystem health or writeability attestation. CLI JSON
uses stdout; logs use stderr. No daemon, singleton lock, database, network client,
background task, or command execution is introduced. SQLite and transactional
resource ownership are deferred to FND-03.
