# ARX WORKBENCH-10 — Assessment Pipeline

Cumulative update based on WORKBENCH-09. Requires WORKBENCH-01 storage foundation. No additional dependencies or schema migration.

From the ARX repository root:

```bash
unzip -o ~/Downloads/arx-workbench-10.zip -d ~/Downloads/ && python3 ~/Downloads/arx-workbench-10/apply.py .
```

The script backs up replaced files, installs dependencies, builds the frontend and Rust release workspace once, commits scoped source changes and pushes. Optional `--no-push`. No clean-tree or commit gate; failure stops before commit/push. No manual checks required.

## Product workflow

The default landing view is Assessment pipeline, not the previous metrics dashboard. It projects a five-lane DAG from the inventory and graph snapshots. Select a step to see facts, prerequisites, a review guide, a result form and linked evidence. Outcomes are written to the existing native investigation journal, not browser storage. Record a structured discovery in the inspector to create further review branches. Unknown, blocked, skipped, inconclusive and completed outcomes are distinct. A changed fingerprint reopens affected reviews and blocks downstream closure. Use Inventory to enter or import endpoint data; use Access contexts to record permissions; use Report Studio to review and export.

## Examples

Two explicit offline demo actions create separate persisted synthetic assessments: Web perimeter and Internal Windows lab. They contain documentation-only TEST-NET addresses, synthetic services, an identity, an application or share, a partly completed review and synthetic linked evidence. The internal example also records a simulated session and read permission. No scan or connection occurs. Demo creation consists of several native calls; if one fails the partially populated DEMO assessment is opened rather than hidden.

## Validation and limits

The pure pipeline engine was executed with synthetic snapshots to verify initial readiness, newly discovered branches, dependency gating, invalidation of stale service reviews and report readiness. Its TypeScript and demo helper were strictly typechecked using the existing source contracts and an ambient declaration for the unavailable IPC library. All 13 TypeScript/TSX source files in this cumulative payload were transpiled for syntax. Python syntax and archive integrity checked. Actual Tauri, dependency-aware frontend build and Rust compilation are not verified in the generation environment.

The engine is a deterministic TypeScript projection over existing persisted native data; the pipeline definition is not yet a native, editable Rust rule graph. The versioned marker stored in investigation notes uses a non-cryptographic change token; it is not evidence integrity verification. Cross-process deduplication is not transactional, and snapshot reads are separate. The pipeline is a guided manual assessment/review workflow, not an automated exploitation system or a complete attack-technique catalog. Completion measures recorded work, not successful compromise or exhaustive coverage. The user must verify actual findings and report contents. SQLite and exports remain unencrypted.
