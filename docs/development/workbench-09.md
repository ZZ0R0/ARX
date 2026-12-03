# WORKBENCH-09

Replace the investigation form collection with a queue and selected-record detail panel. Filter by state, host and text; list and board layouts use the same persistent records. References resolve from investigation_references.body, and evidence is attached to the selected investigation and its host. The state transition remains explicit; completion is not a finding.

Report Studio uses the existing recorded-data Markdown source. Section selection rebuilds the source selection; manual edits require explicit confirmation before replacement. Export review is invalidated on edits. Export writes the reviewed text, not a regenerated report. HTML supports a deliberately limited heading/list/paragraph renderer and escapes all user content. The directory is private on Unix and filenames are generated internally. Exports are unencrypted. No new schema migration.
