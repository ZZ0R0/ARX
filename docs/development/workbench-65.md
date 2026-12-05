# WORKBENCH-65 — File integrity evidence

A read-only offline diagnostic for explicitly selected local copies is available under Library > Imported reports and the host-resource-ownership / smb-file-relation advice inspectors. It uses Web Crypto SHA-256, exact case-sensitive names, bounded JSON declarations and sequential reads. No new dependency, IPC, schema or network command. The reviewer supplies the reference, verifies its approval and confirms comparable scope. No automatic findings or fact insertion. The minimized review is attached through the existing evidence path; names, lengths and hashes may still be sensitive.

Limits: 128 manifest entries, 128 selected files, 16 MiB per file, 64 MiB total selected bytes, 128 KiB UTF-8 manifest. No automatic path lookup, filesystem inventory, signature verification, malware detection or live host collection. The JSON reader uses ordinary JSON parsing; use canonical manifests from trusted sources. Changes do not establish tampering. Missing selections do not establish deletion. The renderer must provide Web Crypto; full application reception is open.

Example: use `docs/examples/ingestion/integrity-review/manifest.json` as the synthetic reference, and explicitly select `empty.txt`, `sample.txt` and `unlisted.txt` from the same directory. With a reviewed synthetic scope, expect one of each result status. Save the summary if the result is correct. The native application build and UI operation must still be confirmed locally.

No new native rule or command template. Two courses and quick references revised; independent guide added. Existing investigations referencing the two revised rules may become stale due to revision/digest changes.
