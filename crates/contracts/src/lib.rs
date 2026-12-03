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
