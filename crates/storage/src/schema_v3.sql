CREATE UNIQUE INDEX investigations_workspace_id ON investigations(workspace_id,id);
CREATE TABLE evidence_files (
 workspace_id TEXT NOT NULL REFERENCES workspaces(id), id TEXT NOT NULL,
 host_id TEXT, investigation_id INTEGER, name TEXT NOT NULL, note TEXT NOT NULL,
 sha256 TEXT NOT NULL CHECK(length(sha256)=64), content BLOB NOT NULL CHECK(length(content) BETWEEN 1 AND 4194304),
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 PRIMARY KEY(workspace_id,id),
 FOREIGN KEY(workspace_id,host_id) REFERENCES hosts(workspace_id,id),
 FOREIGN KEY(workspace_id,investigation_id) REFERENCES investigations(workspace_id,id)
) STRICT;
CREATE INDEX evidence_investigation ON evidence_files(workspace_id,investigation_id);
CREATE TABLE knowledge_packs (
 workspace_id TEXT NOT NULL REFERENCES workspaces(id), pack_id TEXT NOT NULL, revision TEXT NOT NULL,
 title TEXT NOT NULL, sha256 TEXT NOT NULL, imported_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 PRIMARY KEY(workspace_id,pack_id)
) STRICT;
CREATE TABLE knowledge_entries (
 workspace_id TEXT NOT NULL, pack_id TEXT NOT NULL, entry_id TEXT NOT NULL, title TEXT NOT NULL,
 body TEXT NOT NULL, reference TEXT NOT NULL, category TEXT NOT NULL, tags TEXT NOT NULL,
 PRIMARY KEY(workspace_id,pack_id,entry_id),
 FOREIGN KEY(workspace_id,pack_id) REFERENCES knowledge_packs(workspace_id,pack_id) ON DELETE CASCADE
) STRICT;
CREATE INDEX knowledge_entries_title ON knowledge_entries(workspace_id,title);
