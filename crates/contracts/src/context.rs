//! Recorded access context and documentation completeness contracts.
use crate::HostId;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct SessionInput {
    pub host_id: HostId,
    pub identity_id: Option<String>,
    pub label: String,
    pub platform: String,
    pub principal: String,
    pub provenance: String,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SessionRecord {
    pub id: String,
    pub data: SessionInput,
    pub opened_at: String,
    pub closed_at: Option<String>,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct PermissionInput {
    pub session_id: String,
    pub resource: String,
    pub permission: String,
    pub outcome: String,
    pub provenance: String,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PermissionRecord {
    pub id: i64,
    pub data: PermissionInput,
    pub created_at: String,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ContextCheck {
    pub id: String,
    pub host_id: HostId,
    pub subject: String,
    pub title: String,
    pub status: String,
    pub missing: Vec<String>,
    pub present: Vec<String>,
    pub reference: String,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ContextSnapshot {
    pub schema_version: u32,
    pub sessions: Vec<SessionRecord>,
    pub permissions: Vec<PermissionRecord>,
    pub checks: Vec<ContextCheck>,
}
