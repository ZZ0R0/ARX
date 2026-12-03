use arx_contracts::{AppError, ErrorCode, RuntimePaths};
use std::{
    env, fs,
    path::{Path, PathBuf},
};

#[derive(Debug)]
pub(crate) struct Paths {
    pub config: PathBuf,
    pub data: PathBuf,
    pub state: PathBuf,
    pub cache: PathBuf,
    pub workspaces: PathBuf,
}

fn invalid(message: &'static str) -> AppError {
    AppError::new(ErrorCode::InvalidInput, message)
}

#[cfg(target_os = "linux")]
fn base(variable: &str, fallback: &str) -> Result<PathBuf, AppError> {
    if let Some(value) = env::var_os(variable) {
        let path = PathBuf::from(value);
        if path.is_absolute() {
            return Ok(path);
        }
    }
    let home = env::var_os("HOME")
        .map(PathBuf::from)
        .filter(|path| path.is_absolute())
        .ok_or_else(|| invalid("HOME must be an absolute path when XDG defaults are needed"))?;
    Ok(home.join(fallback))
}

impl Paths {
    #[cfg(target_os = "linux")]
    pub fn discover() -> Result<Self, AppError> {
        let config = base("XDG_CONFIG_HOME", ".config")?.join("arx");
        let data = base("XDG_DATA_HOME", ".local/share")?.join("arx");
        let state = base("XDG_STATE_HOME", ".local/state")?.join("arx");
        let cache = base("XDG_CACHE_HOME", ".cache")?.join("arx");
        let workspaces = data.join("workspaces");
        Ok(Self {
            config,
            data,
            state,
            cache,
            workspaces,
        })
    }

    #[cfg(not(target_os = "linux"))]
    pub fn discover() -> Result<Self, AppError> {
        Err(invalid("ARX runtime currently supports Linux only"))
    }

    pub fn config_file(&self) -> PathBuf {
        self.config.join("runtime.json")
    }

    pub fn prepare(&self) -> Result<(), AppError> {
        // Validate path encoding before making any changes. IPC paths must be lossless.
        self.snapshot()?;
        for path in [
            &self.config,
            &self.data,
            &self.state,
            &self.cache,
            &self.workspaces,
        ] {
            ensure_private_dir(path)?;
        }
        Ok(())
    }

    pub fn snapshot(&self) -> Result<RuntimePaths, AppError> {
        fn text(path: &Path) -> Result<String, AppError> {
            path.to_str()
                .map(str::to_owned)
                .ok_or_else(|| invalid("Runtime paths must be valid UTF-8"))
        }
        Ok(RuntimePaths {
            config_dir: text(&self.config)?,
            data_dir: text(&self.data)?,
            state_dir: text(&self.state)?,
            cache_dir: text(&self.cache)?,
            workspaces_dir: text(&self.workspaces)?,
            config_file: text(&self.config_file())?,
        })
    }
}

fn ensure_private_dir(path: &Path) -> Result<(), AppError> {
    let failed = || AppError::new(ErrorCode::Internal, "Unable to prepare a runtime directory");
    match fs::symlink_metadata(path) {
        Ok(_) => {}
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => {
            let mut builder = fs::DirBuilder::new();
            builder.recursive(true);
            #[cfg(unix)]
            {
                use std::os::unix::fs::DirBuilderExt;
                builder.mode(0o700);
            }
            builder.create(path).map_err(|_| failed())?;
        }
        Err(_) => return Err(failed()),
    }
    let metadata = fs::symlink_metadata(path).map_err(|_| failed())?;
    if !metadata.is_dir() || metadata.file_type().is_symlink() {
        return Err(invalid(
            "Runtime directory must be a real directory, not a symlink",
        ));
    }
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        if metadata.permissions().mode() & 0o077 != 0 {
            return Err(invalid(
                "Runtime directory must not grant group or other permissions",
            ));
        }
    }
    Ok(())
}
