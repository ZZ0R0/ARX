# Review explicitly associated configuration scope

## Concept

A saved file, effective service settings and active process behavior are distinct observations. An endpoint association describes a recorded scope, not effective configuration.

Record the instance, source layer, capture instant, and baseline revision. Defaults, include files, environment overrides and deployment layers can change effective settings. Compare independent observations only when their scope and units agree. A configuration difference is not automatically a vulnerability.

## Evidence review

- Confirm the exact endpoint and the recorded relationship using its provenance.
- Identify the source scope, owner and capture time; distinguish declared state from effective behavior.
- Record independently verified evidence and explicit unknowns.

## Worked example

A fictional deployment documents a configuration for one instance on tcp:8443 and a different instance on tcp:443. A policy review of one instance cannot reuse the other configuration. Preserve unknown effective settings rather than guessing.

## Record in ARX

- Configuration layer and instance
- Approved baseline revision
- Comparable observations or unknown

## Interpretation and limitations

Documentary review only. No live access attempt, automatic exploitation or vulnerability inference. An explicit association does not establish security or access.

## Reference

- https://csrc.nist.gov/pubs/sp/800/115/final
