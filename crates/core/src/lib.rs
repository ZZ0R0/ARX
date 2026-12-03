//! Framework-independent application core for ARX.
#![forbid(unsafe_code)]

use arx_contracts::{AppDiagnostics, BuildInfo, FoundationStatus, RuntimePolicy, SCHEMA_VERSION};

pub const VERSION: &str = env!("CARGO_PKG_VERSION");

/// Read-only foundation metadata. Does not perform system health checks.
#[must_use]
pub fn diagnostics() -> AppDiagnostics {
    AppDiagnostics {
        schema_version: SCHEMA_VERSION,
        status: FoundationStatus::FoundationOk,
        build: BuildInfo {
            version: VERSION.to_owned(),
            operating_system: std::env::consts::OS.to_owned(),
            architecture: std::env::consts::ARCH.to_owned(),
        },
        policy: RuntimePolicy {
            offline_first: true,
            artificial_intelligence: false,
            autonomous_execution: false,
        },
    }
}
