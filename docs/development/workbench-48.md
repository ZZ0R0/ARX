# WB-48 — Inventory comparison and evidence reuse

## Business workflows

Compare two explicitly supplied CycloneDX or SPDX JSON inventories in Library > Imported reports or the existing investigation report panel. Each original is limited to 8 MiB and parsed using the existing 10,000-row cap. Exact plain versioned PURLs with matching version fields are eligible for grouping. Unsupported coordinates, missing versions, encoded values and qualifiers are unresolved. Multiple rows for a coordinate on either side prevent automatic pairing. Categories describe declarations only; no install/removal or upgrade inference, no target association or advisory matching. Selection is capped at 100 groups; groups with more than five declarations per side are preview-only and must be reviewed in the source files. Stored summaries retain both byte SHA-256 digests, selected rows, scope and limitations. Attachment storage uses the existing workspace or investigation callback, not a new transaction model.

The calculators in Next Steps can now use a matching typed metadata fact from the native rule evidence IDs for the exact endpoint. Select a record and explicitly apply the values. TLS requires both valid interval bounds from one record; DNS preloads the current serial; SSH preloads the first fingerprint. Duplicate clauses or malformed values are rejected. The independent comparison input and review instant remain manual. Record ID, revision and source are displayed; editing a sourced field clears the binding. This is documentary interpretation, not cryptographic or network validation.

## Reception criteria (not run in Tauri)

- Load `docs/examples/reports/synthetic-inventory-before.json` and `synthetic-inventory-after.json`; expect one changed, one earlier-only, one later-only, one equal, one ambiguous and two unresolved groups. Select and save a subset, verify the evidence includes both source digests and the scope. Repeat inside an investigation.
- Load a SARIF file into the comparison panel; reject it. Swap files, expect earlier/later categories to swap. Replacing a file clears selection. Large ambiguous groups must not be silently saved.
- Use existing synthetic metadata scenarios; select an observation from a TLS/DNS/SSH review and verify the calculator inputs and provenance. Invalid or duplicate clauses do not preload. No cross-endpoint fact substitution and no automatic result write.
- Compile on target workstation and perform controlled reception. No new dependency, migration or IPC. Not a full PURL implementation; conservative exact string comparison only.

## Remaining scope

No new network collector, automated exploit selection, targeted dictionary selection, or target-to-advisory matching. Existing business criteria remain open. No automatic launch or peripheral work.
