# WORKBENCH-41 — Direct reference ingestion and explicit HTTP collection

## Build and installation

From the ARX repository root, run `python3 ~/Downloads/arx-workbench-41/apply.py .`. No automatic application startup. `--no-push` and `--package` remain supported. Launch or isolated reception are independent actions outside the installer. Previous version WB-40 compiled locally; this new Rust implementation has not been compiled in the delivery environment.

## Direct original reference import

Open Library > Reference catalog > Manage reference packs. Choose Original NVD CVE 2.0 page, set shard `training`, and import `docs/examples/knowledge/nvd-configuration-example.json`. Search exact `CVE-2099-900003` and open its reference. It is a synthetic record, not a real CVE. Expected: one reference, group C1 AND, two OR children, two criterion flags, start inclusive and end exclusive version fields, source SHA-256. No finding or recommendation is automatically created. Reimport the same shard to replace it; different shards coexist, including any overlapping CVE IDs. The original CPE example is accepted under Original NVD CPE 2.0 page. Search `fictional_component`. Use a separate shard per input page. The old Python converter remains a documentary compatibility utility and does not preserve all configuration structure.

Native format arguments are `nvd-cve:training` or `nvd-cpe:training` in the existing knowledge import CLI. The reference bodies preserve group structure for human interpretation, not a complete CPE matcher or vendor version comparator. See the NVD Vulnerability APIs documentation at https://nvd.nist.gov/developers/vulnerabilities.

## HTTP diagnostic reception

Use only a local controlled HTTP endpoint that you own or are expressly authorized to inspect. The regular (non-demo) assessment must have the literal address and the open TCP HTTP service already registered. In the service inspector, open Import structured discoveries > Summarize collected metadata > Collect one HTTP response. Confirm the scope, collect, inspect the redacted single header block, prepare a fact draft, preview and record. The current HTTP metadata gap should disappear for that endpoint and a metadata interpretation review should appear. This uses the existing native rules and typed fact mechanism, not a separate engine.

Check that status, selected media type and length fields, and security header presence are represented, but cookie values, authorization values and arbitrary headers are omitted. An HTTP redirect is not followed. No login, custom URL path, headers, proxy, shell, retries or TLS bypass are offered. The collector does not enumerate targets. HTTPS by literal IP can fail normal certificate checks; retain manual import as fallback. A 4xx or 5xx response is still a response observation, not a successful application access. A malformed or multiple-block response is rejected. If context changes during collection, the result is rejected. Once prepared, normal human review and preview semantics apply; a historical observation is not a continuous monitor.

The native worker limits stdout to 64 KiB, has a fixed process timeout and serializes collection. There is no cancellation control during the short bounded operation. No automatic network action occurs in synthetic example missions. A user scope assertion is not a network allowlist or external authorization verification.

## List metadata

In the course library, open Local text-list inventory and load `docs/examples/knowledge/list-inventory-example.json`. The list contains two harmless synthetic entries. Search by filename, review byte counts, clear the view by leaving the library. Real metadata can be generated with the existing local inventory script; the GUI does not read the contents or generate, select or execute attack dictionaries.

## Validation and open items

No new dependencies or SQLite migration. WB-40 locally compiled; WB-41 Rust/Tauri compilation and end-to-end reception remain to be confirmed. No additional rules were introduced. No automatic asset-to-CVE matching, target-adapted wordlists, exploitation module selection or exploit execution. No new unrelated screens or reporting changes.
