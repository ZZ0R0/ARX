CREATE TABLE private_notes (
    workspace_id TEXT PRIMARY KEY NOT NULL REFERENCES workspaces(id),
    revision INTEGER NOT NULL CHECK(revision BETWEEN 1 AND 2147483647),
    format INTEGER NOT NULL CHECK(format = 1),
    salt BLOB NOT NULL CHECK(length(salt) = 16),
    nonce BLOB NOT NULL CHECK(length(nonce) = 24),
    ciphertext BLOB NOT NULL CHECK(length(ciphertext) BETWEEN 16 AND 1048592)
) STRICT;
