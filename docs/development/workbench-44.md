# WORKBENCH-44 — Verified evidence and review history

## Implementation

Evidence attachments were immutable but the desktop could only verify integrity; reading a saved worksheet required a CLI export. The existing native `evidence_content` reader verifies the SHA-256 stored in SQLite and scopes retrieval to the selected workspace. A shared read-only preview now validates byte shape and size (up to 4 MiB), decodes strict UTF-8, refuses binary/control characters, renders literal text and limits the display to 65,536 UTF-16 code units without splitting a surrogate pair. Original bytes are unchanged. No clipboard or network operation is initiated. Binary files still require the existing CLI export.

In the NVD reference detail, Prior condition worksheets lists the previous manual review attachments for the exact CVE ID, NVD shard and selected host (or workspace-wide scope). The existing name/note convention is documentary metadata and can be mimicked by a manually attached file; it is not an authenticated type marker. The displayed source digest is compared to the installed revision, not the date of the review. The underlying document must be reviewed independently. Changing reference or host resets the component; saving another worksheet invalidates the displayed history. Lists are loaded only upon request, using the existing evidence list API (which is not paginated).

The native checksum verifies consistency of stored bytes, not source authenticity. Previous reviews are not reinterpreted, promoted to findings or matched against targets. Ordinary evidence remains unencrypted. No new migration, Rust IPC, command renderer or dependency.

## Reception before further feature development

1. Compile the cumulative WB-44 delivery. No automatic application launch. WB-40 is the last locally confirmed release build in the supplied conversation; do not infer later build success.
2. In a separate controlled session follow WB-36/37/38/41/42/43 walkthroughs for inventory, typed facts, native next-step states, local acquisition, references and revision. Use the synthetic fixtures; do not enter credentials or sensitive material.
3. Save a manual worksheet using the WB-42 fictional NVD example. Open the prior worksheets section for the same scope, load history and verify the saved text. Check that selecting another host or another shard does not include it. Import a different revision of the same shard; reopen and verify the old attachment is labeled historical.
4. Open the evidence register; verify plain text, a large text attachment and a binary attachment. Confirm the preview bound and that binary is not rendered. Compare retained bytes using the existing CLI export if needed.
5. Record whether each business workflow is accepted, blocked or outside scope. Do not declare a stable V1 based on static source checks alone. Freeze speculative feature work until actual results identify gaps.

The original requested automated exploitation, target-oriented CVE matching, target-adapted attack dictionaries and Metasploit module execution are not delivered. The safe investigation/review scope remains subject to actual compilation and functional reception.
