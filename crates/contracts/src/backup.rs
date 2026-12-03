//! Local backup and integrity contracts.
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BackupAudit {
    pub schema_version: u32,
    pub workspace_count: u64,
    pub evidence_count: u64,
    pub evidence_bytes: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BackupReceipt {
    pub path: String,
    pub sha256: String,
    pub bytes: u64,
    pub audit: BackupAudit,
}
