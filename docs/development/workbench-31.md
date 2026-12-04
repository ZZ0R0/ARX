# WB-31 — Contextual learning and catalog coverage

## Reception procedure

Use the isolated profile if the ordinary workspace contains real assessment data. The example uses synthetic records only and needs no network activity.

1. Start ARX. Without a mission, open Library and verify that Methodology is available. Search for `fingerprint`, read the guide and its questions and answers.
2. Open Examples and create the Knowledge coverage walkthrough mission. Select the DHCP service. Expand Learn about this service; the course and cheatsheet should open in the current inspector.
3. Select the closed CoAPS service. Its documented protocol topic, if present in the registry, must remain readable but must not be described as a current rule match.
4. Open Investigation > More > Knowledge coverage. With the default bundled catalog, expect six specialized matches out of seven open endpoints; the closed endpoint does not count. The unknown service is listed as generic only. Additional installed packs can change these counts.
5. Choose All endpoints, search for DHCP, and open the references for that row. The same document should be available without leaving the canvas.
6. Expand Aggregate protocol coverage and copy the JSON. The output aggregates all open endpoints in the selected machine filter, independent of the text search. It includes no host IDs or addresses, notes or evidence. Review protocol labels before sharing, as arbitrary recorded labels can still be sensitive.
7. Open Library > Methodology in an active mission and verify that all six guides remain available.

## Authoring

Independent guides live in `knowledge/guides/`. Add a Markdown file with a unique lowercase alphanumeric/hyphen identifier, then add its metadata to `index.json` (`id`, `title`, `category`, `summary`). Use the supported Markdown subset (headings, lists, emphasis, code fences). Rebuild to include the new bundled document. These guides do not generate recommendations and are not part of local rule packs.

The existing validator rejects missing, oversized or orphaned guide files and duplicate IDs. The source audit reports their counts, word counts and hashes. A rule course remains in `knowledge/review/courses` and its cheatsheet in `knowledge/review/cheatsheets`.

## Limitations

The catalogue still contains 51 rules and ten scenarios; the six independent guides do not extend the rule set or certification coverage. Native Rust/Tauri build and GUI reception remain local. No new dependency or database migration. Aggregate coverage is derived from the current UI snapshot and is not a security or vulnerability score.
