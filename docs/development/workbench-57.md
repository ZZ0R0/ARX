# WB-57: Host access policy evidence reconciliation

## Scope
Three rules use the existing native local relationship predicate. The host track now has three rule-backed topics. The new offline matrix tool is available from these rules and the existing directory-membership and application-principal reviews. It accepts two independent UTF-8 TSV files, at most 256 KiB and 1,000 rows each. Policy decisions are allow/deny; observations may also be unknown. Exact control identifiers and pseudonymous principal, resource and operation aliases must agree. Duplicate IDs or tuples reject the source; no fuzzy matching or assumed rights. The saved summary contains control IDs, documentary outcomes, scope and both byte digests, not the input aliases or decisions. It uses existing attachment handling; no new native API or database migration. The rules remain tied to host-level relations, and do not establish service binding.

## Acceptance criteria
- In the synthetic Host access relationship review scenario, the observed host should match the three new rules; the hypothetical and closed-service hosts should not.
- Open a new host review and select `docs/examples/ingestion/synthetic-access-policy.tsv` and `synthetic-access-observed.tsv`. Confirm the fictional scope. Expected: one consistent, one different, two unresolved, one not covered. Change a tuple or remove a row and verify that it remains unresolved. Duplicate control IDs or duplicate tuples must be rejected. Replacing either file clears scope confirmation.
- In a real authorized documentary review, attach the minimized JSON only after human confirmation. The investigation outcome is independent. Reopen the stored evidence and check both digests. No real credentials, identities or sensitive paths in the source files or the saved scope.

## Validation performed
Strict TypeScript compilation of `access-matrix.ts`, 19 independent assertions on synthetic inputs, syntax transpilation of 79 TS/TSX modules, static knowledge validation of 69 rules and 18 scenarios, catalog audit with no issues. The scenario predicates were independently inspected, not executed through the Rust registry. Full frontend, Rust/Tauri compilation and desktop behavior remain to be verified locally. No new dependency or migration; no automatic launch.
