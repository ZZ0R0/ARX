//! Versioned manual knowledge graph and investigation journal contracts.
use crate::HostId;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct EntityInput {
    pub host_id: Option<HostId>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub endpoint: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub metadata_kind: Option<String>,
    pub kind: String,
    pub label: String,
    pub notes: String,
    pub provenance: String,
    pub confidence: String,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GraphEntity {
    pub id: String,
    pub data: EntityInput,
    pub created_at: String,
    pub revision: i64,
    pub archived: bool,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct RelationInput {
    pub source_id: String,
    pub target_id: String,
    pub kind: String,
    pub provenance: String,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GraphRelation {
    pub id: i64,
    pub data: RelationInput,
    pub created_at: String,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct InvestigationInput {
    pub host_id: Option<HostId>,
    pub title: String,
    pub notes: String,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Investigation {
    pub id: i64,
    pub host_id: Option<HostId>,
    pub title: String,
    pub notes: String,
    pub status: String,
    pub result: String,
    pub created_at: String,
    pub reference: Option<crate::ReferenceOrigin>,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GraphSnapshot {
    pub schema_version: u32,
    pub entities: Vec<GraphEntity>,
    pub relations: Vec<GraphRelation>,
    pub investigations: Vec<Investigation>,
    pub positions: Vec<GraphPosition>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct GraphPosition {
    pub node_id: String,
    pub x: f64,
    pub y: f64,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct EntityEdit {
    pub expected_revision: i64,
    pub label: String,
    pub notes: String,
    pub provenance: String,
    pub confidence: String,
    pub archived: bool,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EntityRevision {
    pub revision: i64,
    pub label: String,
    pub notes: String,
    pub provenance: String,
    pub confidence: String,
    pub archived: bool,
    pub recorded_at: String,
}
