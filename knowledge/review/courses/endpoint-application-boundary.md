# Review explicitly associated application boundary

## Concept

A listener and application are separate objects. The record identifies the declared association, not the routing or authorization behavior.

HTTP can carry several virtual applications through one listener; a reverse proxy may terminate TLS without owning the application. Document the listener, declared application identity, owner and source separately. A verified relationship is not an access decision.

## Evidence review

- Confirm the exact endpoint and the recorded relationship using its provenance.
- Identify the source scope, owner and capture time; distinguish declared state from effective behavior.
- Record independently verified evidence and explicit unknowns.

## Worked example

A fictional inventory states that the reporting application is associated with tcp:443. Another application is recorded on tcp:8443. The second record must not become evidence for the first endpoint. If the owner has not confirmed routing, document that uncertainty.

## Record in ARX

- Application identity and ownership
- Source scope and observation time
- Independent routing evidence or unknown

## Interpretation and limitations

Documentary review only. No live access attempt, automatic exploitation or vulnerability inference. An explicit association does not establish security or access.

## Reference

- https://www.rfc-editor.org/rfc/rfc9110
