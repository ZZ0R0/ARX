# Foundation contracts — FND-01

The dependency direction is adapters -> core -> contracts. The desktop adapter also depends on contracts for its public IPC return type. Contracts do not depend on Tauri, a database, or platform-specific APIs.

## Identifiers

WorkspaceId, HostId, ObservationId and EvidenceId are distinct opaque UUID newtypes. New values use UUID v4. Parsing and deserialization reject nil UUIDs; existing non-nil UUIDs are accepted. Serialization uses the UUID crate's human-readable representation (canonical hyphenated string in JSON). The database must later enforce uniqueness and referential integrity; IDs alone are not authorization tokens.

## Errors

AppError contains a stable snake_case ErrorCode and a human-readable message. Do not include credentials, raw tool output, or other sensitive mission information in messages. The error structure is available for future fallible application commands; the diagnostics command is infallible and returns AppDiagnostics directly.

## Diagnostics contract v1

`app_diagnostics` (Tauri IPC) and `arx doctor --json` expose the same core-generated structure. The frontend treats IPC as untrusted input and checks required fields and schema version before displaying data. Policy fields are design declarations, not proofs of network isolation or runtime security. The status only means foundation metadata could be constructed; it does not certify installation health, persistence, or examination compliance.

Breaking changes require an explicit schema version change and adapter updates. Rust package version and wire schema version are independent. There is no generic arbitrary command runner.

## Deferred

Persistence, workspace lifecycle, security hardening (including CSP), full UI shell, import adapters, knowledge content, and certification approval are not included.
