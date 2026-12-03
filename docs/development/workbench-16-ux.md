# WORKBENCH-16 — Calm workspace (UX correction)

## Decision

Do not make the user learn every subsystem before starting a mission. Preserve the domain model and the native recommendation registry; make the UX follow the user's intent.

Home -> Resume or New assessment -> Discoveries -> Select fact -> Next steps -> Record result. The progression map is a secondary view of the same workspace. Import and example creation are explicit actions. The sidebar exposes the five common routes; advanced specialist views are in More tools. The inspector is a selection-dependent panel, not permanent content.

## Implementation

`MissionHome.tsx` is the assessment launcher. `App.tsx` loads the last workspace without automatically navigating away from Home. `PipelineWorkspace.tsx` retains native context evaluation and existing persistence, reduces duplicated controls, hides the inspector until selected, and exposes a short next-step list with expansion. `FactCanvas.tsx` uses neutral nodes and fewer edge labels. `FactInspector.tsx` keeps data entry actions behind disclosure controls. `AdviceInspector.tsx` makes documentation, provenance and references expandable. `calm.css` defines the new shell and the responsive investigation layout.

No new persistence tables or IPC commands are introduced. No change in recommendation semantics, automatic execution, or data collection capability. The local pack registry and imported data remain unchanged.

## Roadmap impact

This user-prioritized usability correction precedes the remaining acquisition/reporting and release work. The previous WB-16 acquisition/professional workflow milestone is not completed by this delivery. Keep its remaining requirements in the backlog; do not mark V1 complete. Verify usability and compilation locally before additional UX or engine changes.
