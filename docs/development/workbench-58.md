# WB-58 — Systemd service policy diagnostics

A fixed native `systemctl show` worker reads 15 selected security properties plus Id and LoadState for one exact local service. It uses no shell, arbitrary arguments, remote manager selector, service mutation, credentials or privilege elevation; one worker, eight-second process timeout and 32 KiB output limit. The current environment lacks a running systemd system manager, so successful live collection must be received on a Linux systemd host. Canonical alias mismatches and unloaded units are rejected by the parser.

Home exposes local collection and a versioned owner-approved property policy review. The host configuration ownership, SSH configuration and container configuration advice inspectors expose **offline import only**, using the same allowlist and evaluation. No local collection can be attached to a mission. Source hashes, exact unit ID and scope are retained in a minimized summary; unsupported modes or missing declarations remain unresolved. No automatic findings or compliance conclusion. The sample policy is fictional, not a recommended baseline.

## Reception criteria

- Compile workspace and frontend; in Home inspect a known loaded canonical local service, with explicit confirmation; verify missing unit, invalid name and no-system-manager errors.
- Import the synthetic unit and policy from `docs/examples/ingestion` in an applicable advice inspector. After confirming scope, expect two satisfied, one different and one unresolved. Reject duplicate keys, unknown keys, nonloaded units, and mismatched local canonical names. Unsupported property values must never satisfy controls.
- Attach reviewed summary only from an active investigation in imported mode; verify source hashes, unit ID and scope are present, raw values omitted and no automatic conclusion.
- No new dependencies, migration, rule IDs or remote diagnostic templates; the 15-property collector is not equivalent to a full systemd security audit. No automatic launch. Original business criteria remain open.
