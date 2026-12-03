use crate::{EvidenceId, HostId};
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct EvidenceInput {
    pub host_id: Option<HostId>,
    pub investigation_id: Option<i64>,
    pub name: String,
    pub note: String,
    pub content: Vec<u8>,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EvidenceRecord {
    pub id: EvidenceId,
    pub host_id: Option<HostId>,
    pub investigation_id: Option<i64>,
    pub name: String,
    pub note: String,
    pub sha256: String,
    pub size: i64,
    pub created_at: String,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct KnowledgeEntry {
    pub id: String,
    pub title: String,
    pub body: String,
    pub reference: String,
    pub category: String,
    pub tags: Vec<String>,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct KnowledgePack {
    pub schema_version: u32,
    pub id: String,
    pub revision: String,
    pub title: String,
    pub entries: Vec<KnowledgeEntry>,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PackInfo {
    pub id: String,
    pub revision: String,
    pub title: String,
    pub sha256: String,
    pub count: i64,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LibraryHit {
    pub pack_id: String,
    pub entry: KnowledgeEntry,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LibraryPage {
    pub schema_version: u32,
    pub items: Vec<LibraryHit>,
    pub has_more: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct KnowledgeFilter {
    pub query: String,
    pub pack_id: String,
    pub category: String,
    pub tag: String,
    pub offset: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct ReferencePlanInput {
    pub host_id: Option<HostId>,
    pub pack_id: String,
    pub entry_id: String,
    pub expected_sha256: String,
    pub notes: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ReferenceOrigin {
    pub pack_id: String,
    pub entry_id: String,
    pub revision: String,
    pub pack_sha256: String,
    pub entry_title: String,
    pub reference: String,
}
