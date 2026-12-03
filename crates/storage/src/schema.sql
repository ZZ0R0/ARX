CREATE TABLE workspaces (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
) STRICT;
CREATE TABLE hosts (
 id TEXT PRIMARY KEY, workspace_id TEXT NOT NULL REFERENCES workspaces(id), address TEXT NOT NULL,
 label TEXT NOT NULL DEFAULT '', os TEXT NOT NULL DEFAULT '', UNIQUE(workspace_id,address), UNIQUE(workspace_id,id)
) STRICT;
CREATE TABLE artifacts (
 id INTEGER PRIMARY KEY, workspace_id TEXT NOT NULL REFERENCES workspaces(id), kind TEXT NOT NULL,
 content TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
) STRICT;
CREATE TABLE service_observations (
 id INTEGER PRIMARY KEY, workspace_id TEXT NOT NULL, host_id TEXT NOT NULL,
 transport TEXT NOT NULL CHECK(transport IN ('tcp','udp','sctp')), port INTEGER NOT NULL CHECK(port BETWEEN 1 AND 65535),
 name TEXT NOT NULL, product TEXT NOT NULL, version TEXT NOT NULL, state TEXT NOT NULL,
 source TEXT NOT NULL, artifact_id INTEGER REFERENCES artifacts(id),
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 FOREIGN KEY(workspace_id,host_id) REFERENCES hosts(workspace_id,id)
) STRICT;
CREATE INDEX service_history ON service_observations(workspace_id,host_id,transport,port,id DESC);
CREATE VIEW current_services AS SELECT s.* FROM service_observations s WHERE s.id = (
 SELECT max(t.id) FROM service_observations t WHERE t.workspace_id=s.workspace_id AND t.host_id=s.host_id AND t.transport=s.transport AND t.port=s.port
);
CREATE TABLE observations (
 id INTEGER PRIMARY KEY, workspace_id TEXT NOT NULL, host_id TEXT NOT NULL, text TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 FOREIGN KEY(workspace_id,host_id) REFERENCES hosts(workspace_id,id)
) STRICT;
CREATE TABLE findings (
 id INTEGER PRIMARY KEY, workspace_id TEXT NOT NULL, host_id TEXT NOT NULL, title TEXT NOT NULL,
 severity TEXT NOT NULL CHECK(severity IN ('info','low','medium','high','critical')),
 evidence TEXT NOT NULL, remediation TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 FOREIGN KEY(workspace_id,host_id) REFERENCES hosts(workspace_id,id)
) STRICT;
CREATE TABLE events (
 id INTEGER PRIMARY KEY, workspace_id TEXT NOT NULL REFERENCES workspaces(id), kind TEXT NOT NULL, detail TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
) STRICT;
CREATE INDEX events_workspace ON events(workspace_id,id);
CREATE INDEX observations_workspace ON observations(workspace_id,id);
CREATE INDEX findings_workspace ON findings(workspace_id,id);
