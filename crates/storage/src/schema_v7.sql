CREATE TABLE report_drafts (
    workspace_id TEXT PRIMARY KEY NOT NULL REFERENCES workspaces(id),
    revision INTEGER NOT NULL CHECK(revision > 0),
    title TEXT NOT NULL,
    source TEXT NOT NULL,
    body TEXT NOT NULL,
    excluded_json TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
) STRICT;
