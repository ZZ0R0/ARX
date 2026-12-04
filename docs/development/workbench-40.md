# WB-40 — Diagnostic registry and local pack references

## Contract

`knowledge/review/diagnostics.json` is an embedded capability manifest. IDs, tool names, transport and protocol constraints and adapter binding are checked against the compiled Rust renderer allowlist. It does not contain command syntax. Existing renderer output is unchanged for compatible endpoints. A TLS handshake is not automatically a certificate metadata summary. FTPS is still manual because the transport mode is not established by its label.

Local extensions may use `command` with `http-head` or `dns-soa`, a nonempty explicit protocol list (aliases are normalized) and the associated missing metadata type. The pack cannot provide shell syntax or execute commands. Preview includes the approved reference; installation repeats native validation. The schema checks allowed IDs and the matching metadata field; the builder and Rust also enforce protocol applicability.

## Reception in an isolated profile

1. Build with the standard installer and `--acceptance` instead of `--launch` for a fresh profile.
2. Open Library, expand Diagnostic registry, inspect the six entries and their linked courses. Enable the diagnostic-only filter.
3. Install `docs/examples/knowledge/diagnostic-extension-example.json` via Manage local course packs. Expect two new topics; the example overlaps existing reviews deliberately to demonstrate extension mechanics.
4. Open a synthetic mission with an HTTP or DNS service and no corresponding reviewed metadata. The local rule should appear alongside built-in rules. DNS should remain unresolved without a valid unambiguous domain on the selected machine. No network request is needed for reception.
5. Load the synthetic adapter example, preview and save the typed fact. The corresponding missing-evidence recommendation should disappear. Other endpoints remain independent.
6. Disable the pack and confirm its rules no longer appear while historical investigations remain.

To assemble a fresh pack:

```bash
python3 scripts/build_review_pack.py docs/examples/knowledge/diagnostic-source-pack /tmp/arx-diagnostic-extension.json
```

To audit the catalog:

```bash
python3 scripts/audit_knowledge.py
```

## Limits

No new diagnostic renderer or network execution was introduced. Manifest constraints remain tied to code; adding a new renderer requires a software change and recompilation. This is safe declarative reuse, not a scripting system. The native implementation and UI have not been compiled or run in the delivery environment.
