//! Versioned public contracts shared by ARX adapters and the application core.
#![forbid(unsafe_code)]

mod diagnostics;
mod error;
mod identity;

pub use diagnostics::{AppDiagnostics, BuildInfo, FoundationStatus, RuntimePolicy, SCHEMA_VERSION};
pub use error::{AppError, ErrorCode};
pub use identity::{EvidenceId, HostId, ObservationId, WorkspaceId};

mod runtime;
pub use runtime::{
    ConfigSource, LogLevel, RUNTIME_SCHEMA_VERSION, RuntimeConfig, RuntimeDiagnostics, RuntimePaths,
};

mod workbench;
pub use workbench::{
    Event, Finding, Host, ImportSummary, Observation, ReviewItem, Service,
    WORKBENCH_SCHEMA_VERSION, Workspace, WorkspaceSnapshot,
};

mod graph;
pub use graph::{
    EntityEdit, EntityInput, EntityRevision, GraphEntity, GraphPosition, GraphRelation,
    GraphSnapshot, Investigation, InvestigationInput, RelationInput,
};

mod library;
pub use library::{
    EvidenceInput, EvidenceRecord, KnowledgeEntry, KnowledgeFilter, KnowledgePack, LibraryHit,
    LibraryPage, PackInfo, ReferenceOrigin, ReferencePlanInput,
};

mod context;
pub use context::{
    ContextCheck, ContextSnapshot, PermissionInput, PermissionRecord, SessionInput, SessionRecord,
};

mod backup;
pub use backup::{BackupAudit, BackupReceipt};

#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct ReportExport {
    pub path: String,
    pub sha256: String,
    pub bytes: u64,
    pub format: String,
}

/// One explicitly saved report draft per workspace. Review approval is not persisted.
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
#[serde(deny_unknown_fields)]
pub struct ReportDraftInput {
    pub expected_revision: i64,
    pub title: String,
    pub source: String,
    pub body: String,
    pub excluded: Vec<u32>,
}

#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct ReportDraft {
    pub revision: i64,
    pub title: String,
    pub source: String,
    pub body: String,
    pub excluded: Vec<u32>,
    pub updated_at: String,
}
