//! Versioned inventory and assessment contracts.
use crate::{HostId, WorkspaceId};
use serde::{Deserialize, Serialize};

pub const WORKBENCH_SCHEMA_VERSION: u32 = 1;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Workspace {
    pub id: WorkspaceId,
    pub name: String,
    pub created_at: String,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Host {
    pub id: HostId,
    pub address: String,
    pub label: String,
    pub os: String,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Service {
    pub host_id: HostId,
    pub transport: String,
    pub port: u16,
    pub name: String,
    pub product: String,
    pub version: String,
    pub state: String,
    pub source: String,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Observation {
    pub id: i64,
    pub host_id: HostId,
    pub text: String,
    pub created_at: String,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Finding {
    pub id: i64,
    pub host_id: HostId,
    pub title: String,
    pub severity: String,
    pub evidence: String,
    pub remediation: String,
    pub created_at: String,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Event {
    pub id: i64,
    pub kind: String,
    pub detail: String,
    pub created_at: String,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ReviewItem {
    pub id: String,
    pub host_id: HostId,
    pub title: String,
    pub reason: String,
    pub reference: String,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct WorkspaceSnapshot {
    pub schema_version: u32,
    pub workspace: Workspace,
    pub hosts: Vec<Host>,
    pub services: Vec<Service>,
    pub observations: Vec<Observation>,
    pub findings: Vec<Finding>,
    pub events: Vec<Event>,
    pub review_items: Vec<ReviewItem>,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ImportSummary {
    pub matched_hosts: usize,
    pub imported_services: usize,
    pub skipped_hosts: usize,
    pub artifact_id: i64,
}
