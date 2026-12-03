CREATE TABLE graph_entities (
 workspace_id TEXT NOT NULL REFERENCES workspaces(id), id TEXT NOT NULL,
 host_id TEXT, kind TEXT NOT NULL CHECK(kind IN ('identity','group','domain','application','share','file','configuration','session','privilege','network','other')),
 label TEXT NOT NULL, notes TEXT NOT NULL, provenance TEXT NOT NULL,
 confidence TEXT NOT NULL CHECK(confidence IN ('observed','hypothesis','confirmed')),
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 PRIMARY KEY(workspace_id,id), FOREIGN KEY(workspace_id,host_id) REFERENCES hosts(workspace_id,id)
) STRICT;
CREATE TABLE graph_relations (
 id INTEGER PRIMARY KEY, workspace_id TEXT NOT NULL,
 source_id TEXT NOT NULL, target_id TEXT NOT NULL,
 kind TEXT NOT NULL CHECK(kind IN ('associated_with','member_of','belongs_to','observed_in','depends_on','references')),
 provenance TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 CHECK(source_id <> target_id), UNIQUE(workspace_id,source_id,target_id,kind),
 FOREIGN KEY(workspace_id,source_id) REFERENCES graph_entities(workspace_id,id),
 FOREIGN KEY(workspace_id,target_id) REFERENCES graph_entities(workspace_id,id)
) STRICT;
CREATE INDEX graph_relations_target ON graph_relations(workspace_id,target_id);
CREATE TABLE investigations (
 id INTEGER PRIMARY KEY, workspace_id TEXT NOT NULL REFERENCES workspaces(id), host_id TEXT,
 title TEXT NOT NULL, notes TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'planned' CHECK(status IN ('planned','in_progress','completed','inconclusive','skipped')),
 result TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 FOREIGN KEY(workspace_id,host_id) REFERENCES hosts(workspace_id,id)
) STRICT;
CREATE INDEX investigations_workspace ON investigations(workspace_id,id);
