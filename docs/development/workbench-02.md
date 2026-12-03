# WORKBENCH-02

- Database migration 2 adds workspace-scoped manual entities, typed relationships and an investigation journal. Existing v1 databases are upgraded transactionally on open; no application run is performed by the installer.
- Graph view projects registered hosts, their latest service records and manually entered entities. React Flow supplies interactive navigation, selection and node movement. Positions are transient; links to hosts are associations, not proven network routes.
- Protocol library contains 14 local reference cards, matched to explicitly recorded service names. Journal entries require a user action; no execution or vulnerability inference occurs.
- Reports include the graph and investigation journal, clearly retaining hypothesis status. The inventory and graph snapshots are read separately; report generation is not a single cross-snapshot transaction.
- SQLite is not encrypted. Do not enter real secrets. MITRE STIX import, vault, full evidence management and durable canvas positions are future work.
- Compilation is the development gate, not a functional verification.
