ALTER TABLE graph_entities ADD COLUMN revision INTEGER NOT NULL DEFAULT 0 CHECK(revision >= 0);
ALTER TABLE graph_entities ADD COLUMN archived INTEGER NOT NULL DEFAULT 0 CHECK(archived IN (0,1));
CREATE TABLE entity_revisions (
 workspace_id TEXT NOT NULL, entity_id TEXT NOT NULL, revision INTEGER NOT NULL CHECK(revision >= 0),
 label TEXT NOT NULL, notes TEXT NOT NULL, provenance TEXT NOT NULL, confidence TEXT NOT NULL,
 archived INTEGER NOT NULL CHECK(archived IN (0,1)),
 recorded_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 PRIMARY KEY(workspace_id,entity_id,revision),
 FOREIGN KEY(workspace_id,entity_id) REFERENCES graph_entities(workspace_id,id)
) STRICT;
CREATE TABLE graph_positions (
 workspace_id TEXT NOT NULL REFERENCES workspaces(id), node_id TEXT NOT NULL,
 x REAL NOT NULL CHECK(x BETWEEN -10000000 AND 10000000),
 y REAL NOT NULL CHECK(y BETWEEN -10000000 AND 10000000),
 PRIMARY KEY(workspace_id,node_id)
) STRICT;
