# WORKBENCH-50 — Contextual offline policy and release-order review

## Operator workflow

- Select an existing SSH, web, database or management-plane configuration recommendation. Open the policy comparison. Paste the approved and observed non-sensitive TSV extracts, identify both sources, confirm comparable scope and review differences. Copy the value-free summary into the existing investigation outcome if appropriate.
- From the reference library, open the condition worksheet for a selected NVD entry and load its original source. Open release-order arithmetic and enter the independently reviewed release strings and bounds. Choose the supported ordering convention and confirm its applicability. The helper does not transfer a decision to the worksheet.

## Contracts and boundaries

Policy extracts accept up to 256 KiB and 512 unique settings each. Setting names are case-sensitive. Values are exact strings, not parsed settings or inferred defaults. Duplicate keys, malformed rows and empty extracts are rejected. Summaries omit setting values, but identifiers and source descriptions must also be non-sensitive. No automatic write. Release strings are bounded to 256 characters. SemVer build metadata is ignored for precedence; numeric dotted ordering pads missing components with zero. Unsupported conventions must remain manual. No target matching, network execution, exploitation or automatic applicability conclusion.

## Validation status

The delivery environment can type-check the pure TypeScript modules and inspect TSX syntax, but cannot compile the Rust/Tauri application. No database or IPC change. Functional acceptance remains open.
