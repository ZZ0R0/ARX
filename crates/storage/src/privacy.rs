//! Private local database paths. This is access control, not encryption.
use super::{Result, invalid};
use std::{fs, path::Path};
pub(crate) fn private_directory(path: &Path) -> Result<()> {
    let m = fs::symlink_metadata(path).map_err(|_| invalid("Cannot inspect ARX data directory"))?;
    if !m.is_dir() || m.file_type().is_symlink() {
        return Err(invalid("ARX data directory must not be a symlink"));
    }
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        if m.permissions().mode() & 0o077 != 0 {
            return Err(invalid(
                "ARX data directory must not grant group or other permissions",
            ));
        }
    }
    Ok(())
}
pub(crate) fn prepare_database(path: &Path) -> Result<()> {
    for suffix in ["", "-wal", "-shm", "-journal"] {
        let mut name = path.as_os_str().to_os_string();
        name.push(suffix);
        let p = std::path::PathBuf::from(name);
        match fs::symlink_metadata(&p) {
            Ok(m) => {
                if !m.is_file() || m.file_type().is_symlink() {
                    return Err(invalid("Unsafe SQLite file or sidecar"));
                }
                #[cfg(unix)]
                {
                    use std::os::unix::fs::{MetadataExt, PermissionsExt};
                    if m.nlink() != 1 {
                        return Err(invalid("SQLite files must not have hard links"));
                    }
                    fs::set_permissions(&p, fs::Permissions::from_mode(0o600))
                        .map_err(|_| invalid("Cannot secure SQLite file"))?;
                }
            }
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => {
                if suffix.is_empty() {
                    let mut opts = fs::OpenOptions::new();
                    opts.write(true).create_new(true);
                    #[cfg(unix)]
                    {
                        use std::os::unix::fs::OpenOptionsExt;
                        opts.mode(0o600);
                    }
                    opts.open(&p)
                        .map_err(|_| invalid("Cannot create private SQLite database"))?;
                }
            }
            Err(_) => return Err(invalid("Cannot inspect SQLite file")),
        }
    }
    Ok(())
}
