# WORKBENCH-22 — Evidence-driven knowledge

## Offline acceptance sequence (not yet executed in Tauri)

1. Open Examples > Context predicates walkthrough. Two synthetic machines appear. No traffic is generated.
2. Select DEMO-MAIL / DNS. `dns-domain-label-review` is applicable because alpha and beta are distinct recorded names. `ALPHA.EXAMPLE.TEST.` is a duplicate spelling, not a third namespace. The single SOA diagnostic template is unresolved until the domain ambiguity is resolved. `dns-domain-gap` is not applicable.
3. Archive the beta observation using the fact inspector. The ambiguity review disappears, the equivalent alpha spellings resolve to one valid name, and the SOA template becomes available (preview only in demo). Archive both remaining alpha observations: `dns-domain-gap` appears and the template becomes unresolved.
4. Select DEMO-MAIL / HTTPS. The web application is observed, but its configuration is only a hypothesis. `web-app-configuration` must not appear. Revise the synthetic configuration to observed: the recommendation appears, with the two recorded entity IDs and their sources. Reclassify it as a hypothesis: the recommendation disappears.
5. Select DEMO-DIRECTORY / DNS. `dns-domain-gap` appears, even when DEMO-MAIL has a domain. A host-local predicate never consumes a different machine's domain or identity.
6. Select DEMO-DIRECTORY / LDAP. `directory-membership-evidence` appears because of the recorded directed membership edge. Select SMB: `smb-file-relation` appears because of the explicit file-to-share edge. Open Why this step? and Parameters & provenance. Archive an edge endpoint: the related recommendation disappears; the saved graph and journal history remain.
7. Complete a review, then revise one of its supporting observations. Where the predicate remains true, a changed revision invalidates the previous review. Unrelated observations do not enter its evidence token.
8. Reopen the mission and confirm the same applicable reviews. Try a previously saved investigation: old reviews may need a one-time re-review due to the change-token format.

## What is actually implemented

37 bundled JSON rules, 37 courses and 37 cheatsheets, eight scenarios, native host-local evidence matching, native match reasons, ID-checked projection, gap filtering, and documentation. No new dependencies or database migrations. Local packs remain metadata-only; no generic predicate language, autonomous execution, access inference, or complete lab curricula. No full Rust build was performed in the delivery environment. Runtime acceptance remains required.
