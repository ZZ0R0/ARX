# WORKBENCH-28 — Explainable review and coverage

## Review ordering

The existing Next Steps queue still prioritizes in-progress, stale, inconclusive, and planned reviews before newly available ones. Within each bucket, the base information priority receives four points for each blocked review whose only remaining prerequisite is the candidate, capped at twelve points. The rank is computed using the complete pipeline, independent of the visible machine filter. Ties use stable step IDs. The inspector explains the ranking. This is a review-workflow score, not a severity or access score. The rule evaluator and persisted review signatures are unchanged.

## Coverage

Investigation > More > Knowledge coverage presents open recorded endpoints only. Specialized rules have explicit protocol labels; general inventory rules do not count as specialized coverage. The three statuses are:

- Matched: at least one specialized rule returned by the native evaluator.
- Conditional: catalog contains rules for the protocol but none match the current context.
- Generic only: no explicit protocol-specific rule is registered.

The table is scoped by the machine filter and shows catalog rule IDs. It does not assert completeness of a pentest, certification curriculum or ATT&CK coverage. It excludes closed and ambiguous-state endpoints; those can still be inspected in inventory.

## Offline walkthrough

Use Examples > Knowledge coverage walkthrough. Two synthetic machines contain six open known endpoints, one open unclassified endpoint and one closed CoAP-family endpoint. Expect 6/7 open endpoints matched, 0 conditional and 1 generic only with the bundled registry and no local pack overriding the count. The closed endpoint is excluded. Enable Include matched endpoints to inspect all seven. Filter to DEMO-NETWORK and expect 3/4. Open an available step and inspect the ranking reason. Complete all but one review on a machine to see the last prerequisite bonus (if the prerequisite is open); after completing it the triage review should become available.

Six additional infrastructure review courses cover DHCP, BGP, RADIUS, TACACS+, TFTP and CoAP. Each has a JSON rule, original Markdown course and quick reference. The cited RFC is a starting protocol reference, not a claim of latest deployment guidance or HTB module coverage.

## Observation notebook

Select a machine or service, expand Observation notebook and load a local UTF-8 text file into an empty editor. The file is not sent to the backend until explicit save, and its name is not used as verified provenance. Review the content, choose a source and save. Loading defaults to one note per nonblank line; switch to single note if appropriate. Limits remain 100 notes, 4096 bytes each and 512 bytes for source. The UI rejects files over 410000 bytes, invalid UTF-8 and NUL. The source file itself is not preserved as an artifact; use the evidence interface for that. Notes are not automatically promoted to facts and are stored as ordinary plaintext mission records, not in the encrypted note vault.

## Reception limits

No change to the native rule grammar, database schema, dependencies, collector execution or report formats. This is a source increment, not a verified release binary. Build and verify on Linux using the existing acceptance profile. Rule selection remains native, ranking and coverage presentation remain frontend computations.
