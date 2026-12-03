CREATE TABLE investigation_references (
 workspace_id TEXT NOT NULL, investigation_id INTEGER NOT NULL,
 host_id TEXT, pack_id TEXT NOT NULL, entry_id TEXT NOT NULL,
 revision TEXT NOT NULL, pack_sha256 TEXT NOT NULL CHECK(length(pack_sha256)=64),
 entry_title TEXT NOT NULL, reference TEXT NOT NULL, body TEXT NOT NULL,
 PRIMARY KEY(workspace_id,investigation_id),
 FOREIGN KEY(workspace_id,investigation_id) REFERENCES investigations(workspace_id,id),
 FOREIGN KEY(workspace_id,host_id) REFERENCES hosts(workspace_id,id)
) STRICT;
CREATE UNIQUE INDEX investigation_reference_once ON investigation_references(workspace_id,ifnull(host_id,''),pack_id,entry_id,pack_sha256);
CREATE INDEX knowledge_entries_category ON knowledge_entries(workspace_id,category,pack_id,entry_id);
