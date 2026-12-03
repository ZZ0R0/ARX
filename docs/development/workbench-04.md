# WORKBENCH-04 — Recorded access contexts and documentation rules

Adds database migration 4, explicit session records with an optional identity link,
append-only permission observations (including denied and unknown), transactional
projection of a session into the existing graph, and session closure timestamps.
The Sessions and Context views use native IPC. Report exports include recorded
session details and permission observations. `arx context show ID` reads the same
versioned context snapshot. No live connections or credential material are needed.

The embedded JSON rules have a deliberately limited vocabulary (host, service,
session and recorded field presence). Their output explains present and missing
fields. This is a documentation-completeness evaluator, not an exploitation or
vulnerability engine. Imported knowledge packs remain passive references.

Schema upgrades preserve existing records; older releases cannot open schema 4.
No database encryption, runtime testing or examination compliance validation is
provided. No new frontend dependencies. Compilation is the development gate.
