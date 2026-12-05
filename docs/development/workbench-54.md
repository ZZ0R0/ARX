# WB-54 — Offline certificate trust diagnostic

Certificate-related advice now exposes a read-only public certificate validation tool. Inputs are explicitly reviewed local PEM files, an expected DNS name or IP and UTC timestamp. The native worker uses fixed `/usr/bin/openssl verify` arguments, explicit anchors, no default trust stores, server purpose, security level 2, depth limit 12, and an eight-second process timeout. The private temporary directory uses randomly generated names and restrictive permissions; cleanup is best effort on normal return (a crash can leave public material behind). No remote requests are made.

The result distinguishes successful verification, chain verification rejection and indeterminate execution. The user can attach a minimized summary via the existing checked investigation workflow. The digests describe the exact supplied files. No raw certificates or output are persisted by this diagnostic; the ordinary workspace is not fully encrypted.

Limitations: Linux and OpenSSL 3 only; no revocation or live endpoint checks. OpenSSL name matching is not equivalent to browser-specific validation. No new rule or command-template capability count. No automatic trust inference. Full Rust/Tauri compilation and UI reception remain open.
