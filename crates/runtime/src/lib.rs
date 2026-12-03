//! Process-local application runtime. No network or database access.
#![forbid(unsafe_code)]

mod config;
mod paths;

use arx_contracts::{
    AppError, ConfigSource, ErrorCode, LogLevel, RUNTIME_SCHEMA_VERSION, RuntimeConfig,
    RuntimeDiagnostics, RuntimePaths,
};
use std::time::Instant;
use tracing::Level;

pub struct AppRuntime {
    paths: RuntimePaths,
    config: RuntimeConfig,
    source: ConfigSource,
    started: Instant,
}

impl AppRuntime {
    pub fn open() -> Result<Self, AppError> {
        let paths = paths::Paths::discover()?;
        paths.prepare()?;
        let (config, source) = config::load(&paths.config_file())?;
        Ok(Self {
            paths: paths.snapshot()?,
            config,
            source,
            started: Instant::now(),
        })
    }

    /// Process-global subscriber. Call once from the executable adapter, never a library constructor.
    pub fn init_logging(&self) -> Result<(), AppError> {
        let level = match self.config.log_level {
            LogLevel::Error => Level::ERROR,
            LogLevel::Warn => Level::WARN,
            LogLevel::Info => Level::INFO,
            LogLevel::Debug => Level::DEBUG,
        };
        tracing_subscriber::fmt()
            .json()
            .with_max_level(level)
            .with_writer(std::io::stderr)
            .try_init()
            .map_err(|_| {
                AppError::new(ErrorCode::Internal, "Unable to initialize runtime logging")
            })?;
        tracing::info!(event = "runtime_started", "ARX runtime initialized");
        Ok(())
    }

    #[must_use]
    pub fn diagnostics(&self) -> RuntimeDiagnostics {
        RuntimeDiagnostics {
            schema_version: RUNTIME_SCHEMA_VERSION,
            status: "ready".to_owned(),
            version: arx_core::VERSION.to_owned(),
            config_source: self.source,
            config: self.config.clone(),
            paths: self.paths.clone(),
            uptime_seconds: self.started.elapsed().as_secs(),
        }
    }
}

impl Drop for AppRuntime {
    fn drop(&mut self) {
        tracing::debug!(event = "runtime_dropped", "ARX runtime released");
    }
}
