CREATE TABLE access_sessions (
 workspace_id TEXT NOT NULL, id TEXT NOT NULL, host_id TEXT NOT NULL,
 identity_id TEXT, label TEXT NOT NULL, platform TEXT NOT NULL,
 principal TEXT NOT NULL, provenance TEXT NOT NULL,
 opened_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 closed_at TEXT,
 PRIMARY KEY(workspace_id,id),
 FOREIGN KEY(workspace_id,host_id) REFERENCES hosts(workspace_id,id),
 FOREIGN KEY(workspace_id,id) REFERENCES graph_entities(workspace_id,id),
 FOREIGN KEY(workspace_id,identity_id) REFERENCES graph_entities(workspace_id,id)
) STRICT;
CREATE INDEX access_sessions_host ON access_sessions(workspace_id,host_id);
CREATE TABLE permission_observations (
 id INTEGER PRIMARY KEY, workspace_id TEXT NOT NULL, session_id TEXT NOT NULL,
 resource TEXT NOT NULL, permission TEXT NOT NULL,
 outcome TEXT NOT NULL CHECK(outcome IN ('allowed','denied','unknown')),
 provenance TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 FOREIGN KEY(workspace_id,session_id) REFERENCES access_sessions(workspace_id,id)
) STRICT;
CREATE INDEX permission_session ON permission_observations(workspace_id,session_id,id);
