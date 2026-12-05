# WORKBENCH-63 — Integrated DNS SOA diagnostic

## User workflow

Select a registered DNS service or its SOA metadata recommendation, choose the DNS SOA adapter, and explicitly approve the displayed endpoint and unique recorded domain. The local `dig` executable supplies one response. Inspect the returned excerpt, prepare a fact draft, preview and confirm insertion or revision. If the diagnostic fails, record the reason or import an independently reviewed excerpt instead. No action runs automatically.

## Boundaries

The command is fixed in Rust; no command string is executed from the UI or from a pack. Native scope checks repeat the UI constraints on a consistent snapshot. The adapter does not validate DNSSEC or infer server authority. The outer deadline and output limit prevent unbounded work. DNS names in the excerpt are omitted from persisted metadata by the existing adapter; the approved query name remains in provenance. No additional queries, recursion or retries. No new dependency or migration. No automatic launch.

## Reception

On a controlled authorized DNS service, verify success with one matching SOA answer, rejection of a truncated or negative answer, and rejection when the domain or endpoint changes. Check TCP and UDP separately. Confirm that a saved reviewed fact replaces the corresponding metadata-gap recommendation and that previous revisions remain visible. Synthetic demonstration mode must not offer collection. The native process path and full Tauri build have not been executed in the delivery environment.
