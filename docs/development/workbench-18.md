# WORKBENCH-18 — Knowledge Library

## User journey

1. Open a mission and select Library. The default Courses & cheatsheets tab loads the native registry without evaluating the mission graph. Search across titles, protocols, ATT&CK IDs and document text. Select a topic; toggle Course / Cheatsheet. The optional observed-service filter uses the currently selected machine (or all machines when none is selected). Matching is based on explicit protocol labels, not guessed ports.
2. Open Sources & revision to inspect the document origin, revision, digest and any related ATT&CK identifiers. An identifier opens a search in the Reference catalog; it is a documentary link, not proof that a technique occurred.
3. To import the official Enterprise dataset, obtain the Enterprise STIX JSON bundle from MITRE's data and tools page (https://attack.mitre.org/resources/attack-data-and-tools/), then use Reference catalog > Manage reference packs > MITRE ATT&CK Enterprise STIX. The import is local; ARX does not download data. Imported techniques and subtechniques are browsable by category and observed dataset tags (tactics/platforms). The displayed entry count does not measure implemented rule or lab coverage. Existing imports are not automatically filtered again; reimport to apply the updated domain filter.
4. Install a local documentation pack from Courses > Manage local course packs. Existing format and capacity limits apply; local packs do not add executable commands. Refresh reloads the catalog. See `knowledge-authoring.md` for contribution format.

## Engineering notes

`review_catalog` reuses the bounded native registry without evaluating the snapshot. `knowledge_facets` reads actual categories and tags from SQLite, with a 256-tag cap. Reference search prioritizes exact IDs and titles; 50 records per page. The Markdown renderer supports headings, paragraphs, ordered/unordered lists, quotes, inline code/bold and fenced code, not active links or raw HTML. Existing course and cheatsheet content remains data-only. Twelve course files have been expanded and their rule revisions bumped, which intentionally makes any version-dependent prior assessments eligible for reevaluation.

No dependency changes or migrations. The registry still returns full documents (maximum 128 rules) and reference search uses SQLite substring scanning; FTS and server-side document pagination can be considered after profiling. Imports remain workspace scoped; course packs are local application configuration. The corpus is not bundled from HTB or MITRE and is not an exhaustive curriculum. Build and desktop validation must be done locally.
