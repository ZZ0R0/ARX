# WORKBENCH-64 — Endpoint documentary gaps

## Business behavior

- `endpointEntityKinds` requires all listed kinds among active observed/confirmed facts explicitly bound to the current service. `endpointMissingEntityKinds` requires at least one of its listed kinds to lack a reviewed fact on that exact endpoint. Host-wide, other-endpoint, hypothetical and archived records cannot satisfy either presence condition. The absence is a documentation gap, not a finding of insecure configuration.
- The missing predicate requires a nonempty disjoint positive predicate, explicit protocol filter, `open` condition and no command. A matching rule includes the positive evidence, available records of the requested missing kinds, and exact reasons for the remaining gap. Existing `data_gap` categorization includes the new predicate.
- Two bundled rules cover application/configuration and share/configuration evidence gaps. Their original courses and quick references specify scope, capture source, layer and unknowns. Follow-up configuration review uses the existing configuration-boundary rule when a reviewed configuration is recorded for a compatible service. The disappearance of a gap does not prove a satisfactory configuration.
- The structured discovery form in a selected recommendation or ordinary service review requires the operator to choose machine-wide or the exact selected endpoint, where available. It uses the existing native graph insertion and endpoint validation. The change is not an automatic migration of prior host-wide observations. The single-entry form retains the existing graph insertion semantics, without the checked event revision of the batch importer.

## Local knowledge packs

The v1 schema is extended additively. Local packs can use `endpointEntityKinds` and `endpointMissingEntityKinds` with `application`, `configuration` and `share` only. Both require explicit protocols, an open service and no command. The new missing predicate requires disjoint nonempty positive kinds. `metadataIncomplete` is also available for the four existing reviewed metadata kinds, with explicit protocol filters and no command or conflicting metadata predicate. Other local restrictions remain unchanged. The native preview displays the conditions; existing pack installation and activation limits remain in place. Older versions do not understand these new local predicates.

Example: `docs/examples/knowledge/endpoint-review-example.json` (two example entries intentionally duplicating existing reviews at lower priority; disable after demonstration). Source in `docs/examples/knowledge/endpoint-review-source-pack/`, assembled using `scripts/build_review_pack.py`. No new renderer, arbitrary command, exploit matching, access inference or automation of exploitation.

## Acceptance on a compiled application

1. Open synthetic `endpoint-gap-review`. Only web tcp:443 and files tcp:445 should activate the new respective gap rule. Host-wide configuration and same-endpoint hypothesis are not positive configuration evidence. A resource on a closed endpoint or a hypothetical resource is not a qualifying positive fact. The second open endpoint has both kinds recorded and must not match.
2. In the gap recommendation, record an explicitly endpoint-bound observed configuration from a fictional reviewed source. The gap must leave the current queue; the historical record remains available if one was created. Recording the same information as host-wide must not remove the gap.
3. Preview and install the example pack. The preview must show the exact positive and missing kinds and the metadata completeness condition. Confirm expected additional local recommendations and disable the example afterward.
4. Verify an existing local pack from before WB-64 still loads.

## Delivery validation and limits

The source validator accepts 74 bundled rules, 20 scenarios and 16 guides. The example pack was assembled and schema-validated; 13 invalid variants were rejected by both the JSON schema and Python builder. The old three example review packs validate against the updated schema. Independent fixture evaluation predicts the two expected matches and their disappearance after changing the hypothesis to observed. This is not execution of Rust. TypeScript transpilation of all 87 modules and strict checking of the rule contract succeeded. No complete Rust/Tauri build or runtime acceptance was performed in the delivery environment. No new network collector or command template. No peripheral feature work.
