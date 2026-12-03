use arx_contracts::{AppError, ConfigSource, ErrorCode, RUNTIME_SCHEMA_VERSION, RuntimeConfig};
use std::{fs, io::Read, path::Path};

const MAX_CONFIG_BYTES: u64 = 64 * 1024;

pub(crate) fn load(path: &Path) -> Result<(RuntimeConfig, ConfigSource), AppError> {
    let metadata = match fs::symlink_metadata(path) {
        Ok(metadata) => metadata,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => {
            return Ok((RuntimeConfig::default(), ConfigSource::Defaults));
        }
        Err(_) => {
            return Err(AppError::new(
                ErrorCode::Internal,
                "Unable to inspect runtime configuration",
            ));
        }
    };
    if !metadata.is_file() || metadata.file_type().is_symlink() || metadata.len() > MAX_CONFIG_BYTES
    {
        return Err(AppError::new(
            ErrorCode::InvalidInput,
            "Runtime configuration must be a regular file of at most 64 KiB",
        ));
    }
    let file = fs::File::open(path)
        .map_err(|_| AppError::new(ErrorCode::Internal, "Unable to open runtime configuration"))?;
    let mut bytes = Vec::new();
    file.take(MAX_CONFIG_BYTES + 1)
        .read_to_end(&mut bytes)
        .map_err(|_| AppError::new(ErrorCode::Internal, "Unable to read runtime configuration"))?;
    if bytes.len() as u64 > MAX_CONFIG_BYTES {
        return Err(AppError::new(
            ErrorCode::InvalidInput,
            "Runtime configuration exceeds 64 KiB",
        ));
    }
    let value: serde_json::Value = serde_json::from_slice(&bytes).map_err(|_| {
        AppError::new(
            ErrorCode::InvalidInput,
            "Invalid runtime configuration JSON",
        )
    })?;
    if value
        .get("schema_version")
        .and_then(serde_json::Value::as_u64)
        != Some(u64::from(RUNTIME_SCHEMA_VERSION))
    {
        return Err(AppError::new(
            ErrorCode::UnsupportedSchema,
            "Unsupported runtime configuration schema",
        ));
    }
    let config: RuntimeConfig = serde_json::from_slice(&bytes).map_err(|_| {
        AppError::new(
            ErrorCode::InvalidInput,
            "Invalid runtime configuration fields",
        )
    })?;
    Ok((config, ConfigSource::File))
}
