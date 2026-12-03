# WB24 — Scoped acquisition & knowledge authoring

## Acquisition

All four input formats remain offline. The native parser still accepts only recorded results, not a command line or executable. A complete paste can infer one of the known formats; the explicit format selector remains authoritative. File inputs and pasted data retain the existing 8 MiB limit.

`register_hosts` accepts 1–256 explicitly supplied literal IPv4/IPv6 addresses, normalizes them, rejects invalid/duplicate entries and creates new hosts in one SQLite write transaction. Existing registrations remain unchanged. No range expansion, DNS resolution, discovery or scan is performed. The UI requires the operator to confirm the manual list. A registration that creates a host invalidates older scan previews through the existing assessment event revision.

`preview_scan` now distinguishes matched, unregistered and ambiguous blocks. The selected-machine list is paginated independently of the endpoint preview. All unambiguous registered machines are initially selected; the operator can clear or change that selection. Selection is by registered host ID, not arbitrary address or report index. Multiple blocks associated with one ID share a selection. `import_scan_selected` requires the original format+content digest, assessment revision and a nonempty distinct set of selected IDs. Inside one write transaction, it rematches literal addresses, ignores unselected or ambiguous blocks, verifies that every selected ID matched at least once, stores the original source and commits observations and event. A failure rolls back the artifact and observations. Prior import APIs retain their existing behavior. An omitted service is never inferred closed.

**Privacy:** the original input artifact still contains the entire submitted file, including ignored or unselected addresses. It is not a filtered source and is not encrypted. Reduce the input before import if unrelated data must not be stored. Registration and import do not establish authorization; the operator remains responsible for scope.

## Knowledge authoring

Create a source directory with this layout:

```text
source-pack/
  pack.json
  rules/local-inventory-version-gap.json
  courses/local-inventory-version-gap.md
  cheatsheets/local-inventory-version-gap.md
```

The manifest contains `schema_version`, `id` and `revision`. The rules use the existing `schemas/review-pack-v1.schema.json` contract; the rule filename must match its `local-` ID. Each course is required; the cheatsheet is optional. Build a new JSON file with:

```bash
python3 scripts/build_review_pack.py docs/examples/knowledge/source-pack /tmp/arx-review-pack.json
```

The script is standard-library Python, does not overwrite existing output files, never installs content, and checks source structure, bounds, local IDs and allowed metadata predicates. It refuses bundled commands and entity/relationship predicates. The Rust validator remains authoritative.

Select the resulting JSON in Library > Manage local course packs, or Investigation > advanced > Native knowledge registry. The application displays a preview with rule titles, conditions, priorities, metadata prerequisites, reasons, expected review results, references, course and optional cheatsheet. Nothing is installed until explicit confirmation. The native install revalidates the pack, checks its byte digest and existing registry conflicts, then publishes without overwriting an existing file. Installation from both UI paths shares one component. The hash is not a signature and does not establish trust. The old IPC installation path is preserved for compatibility; the checked preview is a UI workflow, not an access-control boundary. Concurrent independent processes installing different conflicting packs may still race; registry reload detects conflicts and reports warnings. Local packs remain metadata-only; no executable template or automatic action is permitted.

## Local acceptance

1. Start a disposable profile with `python3 scripts/acceptance_preview.py` or apply with `--acceptance --no-push`.
2. Create the **Intake walkthrough** example. In Import scan, paste or choose `docs/examples/ingestion/synthetic-scan.xml`. The fixture has two registered machines, five eligible services, and one unregistered block.
3. Clear the selection, select only `192.0.2.61` and import. The expected summary is three service observations and two skipped report blocks. Verify the second registered machine did not receive imported observations; verify the entire source remains available in the import history. Repeat and select the other machine: two service observations and two skipped report blocks.
4. Open manual registration, enter `192.0.2.91` and `192.0.2.92` on separate lines, confirm, and verify both appear without services. Repeat: two existing, zero added. Try one valid address and one invalid entry: no partial registration. Use only synthetic addresses in this profile.
5. In a separate fresh preview, use the example source-pack builder. Choose the resulting JSON in Library, inspect its course and expected results, then cancel. The catalog should still have 37 bundled rules. Reopen, confirm, and check that it has 38 rules. A second installation of the same pack must fail without overwriting the first.
6. In Cross-machine evidence review, install this pack if not already installed in the same profile. Its missing-version review appears only for eligible metadata. Record a synthetic version to verify the recommendation disappears. Reload the library and reopen the same profile to check persistence.

These are local acceptance steps, not assertions that Tauri was executed in the delivery environment. No schema migration or dependency added. Network execution, native ranking, exhaustive coverage of training labs, packaging and end-to-end stabilization remain incomplete.
