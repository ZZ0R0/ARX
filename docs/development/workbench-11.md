# WORKBENCH-11: Context intelligence

## Data flow

Inventory snapshot + graph snapshot -> versioned rule catalog -> typed bindings and applicability -> sorted advice -> pipeline nodes -> persistent investigation outcomes.

- Rule matching requires a recorded open endpoint and the relevant service name; ports alone do not infer a protocol.
- Identity-based advice requires an active observed or confirmed same-host identity. Explicit relationships contribute provenance, not inferred permissions.
- Each rule has a stable ID and catalog revision. Only facts consumed by the rule are included in its revision basis, plus the endpoint fingerprint and prerequisite state. New or modified relevant observations can reopen a review.
- Priority is a deterministic information-gathering heuristic, not risk severity or probability of exploitation. Active/stale steps are prioritized in the queue.
- Fixed diagnostic templates are resolved from typed endpoint and name parameters. A missing or ambiguous DNS name prevents generation; no arbitrary shell syntax is imported from knowledge packs.
- The inspector combines reasons, facts, bindings, template, expected observations, course and references with the existing result/evidence form.

## Sources and learning model

Original explanatory text references RFCs, Nmap documentation, Microsoft Open Specifications and NIST. Public HTB Academy Footprinting, Network Enumeration with Nmap and Information Gathering - Web Edition are related study modules; their proprietary content and lab answers are not bundled. ATT&CK T1046 and T1087 are related knowledge references, not verified adversary behavior. The full STIX catalog stays in Library.

## Limitations

Same-host review advice only, nine initial rules, no external rule compiler, no complete learning curriculum, no credential-guessing templates or automatic selection of target-specific password dictionaries, no command execution. UI scope acknowledgment is not authorization enforcement. Runtime and full dependency-aware builds remain to be verified locally. Database encryption remains outstanding.
