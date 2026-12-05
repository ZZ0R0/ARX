# WORKBENCH-53 — Application relationship and tool transcript review

## User-facing changes

Select Metasploit — redacted transcript in Imported reports, load a previously redacted plain-text file, filter and select literal status lines, document the non-sensitive review context, and attach the summary. The existing investigation attachment path is also available. Raw message bodies are previewed locally but omitted from persisted summaries. Retain the supplied redacted file separately to verify its digest and line references. This is documentary import only, not a module runner, session parser or vulnerability scanner.

Three new catalog rules use the existing native local relation predicate; they require observed/confirmed endpoints of the relation and an open HTTP or HTTPS service on the same host. This does not prove that the service belongs to the application. The synthetic `app-relationship-review` scenario is intended to show all three rules on the observed host and none on the hypothesis-only host. Native evaluation of the scenario remains to be verified locally.

## Compatibility

No database migration, new IPC, dependency or automatic launch. Inventory comparison explicitly rejects non-inventory report types. Existing JSON report parsing remains unchanged. The roadmap is cumulative; latest status is in WB-53.

## Validation

Pure TypeScript module compilation, synthetic parser/summary assertions, TS/TSX syntax check and source catalog validation. Full Rust/Tauri compilation and runtime acceptance are not performed in the delivery environment.
