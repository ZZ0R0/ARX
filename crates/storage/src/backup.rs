//! Portable, consistent, non-destructive SQLite snapshots.
use super::{Result, Store, db, invalid, workspace};
use arx_contracts::{BackupAudit, BackupReceipt, WorkspaceId};
use rusqlite::{Connection, OpenFlags, TransactionBehavior, params_from_iter, types::Value};
use sha2::{Digest, Sha256};
use std::{
    fs::{self, File, OpenOptions},
    io::Read,
    path::{Path, PathBuf},
};

const VERSION: u32 = 9;
const EXTRA_TABLES: &[&str] = &[
    "entity_revisions",
    "graph_positions",
    "report_drafts",
    "private_notes",
];
// Dependency order matters: foreign keys remain enabled throughout the copy.
const TABLES: &[&str] = &[
    "workspaces",
    "hosts",
    "artifacts",
    "service_observations",
    "observations",
    "findings",
    "events",
    "graph_entities",
    "graph_relations",
    "investigations",
    "evidence_files",
    "knowledge_packs",
    "knowledge_entries",
    "access_sessions",
    "permission_observations",
    "investigation_references",
];

fn io_error(_: std::io::Error) -> arx_contracts::AppError {
    invalid("Backup filesystem operation failed (check path, permissions and free space)")
}
fn initialize(c: &Connection, version: u32) -> Result<()> {
    c.pragma_update(None, "foreign_keys", true).map_err(db)?;
    c.pragma_update(None, "trusted_schema", false).map_err(db)?;
    for sql in [
        include_str!("schema.sql"),
        include_str!("schema_v2.sql"),
        include_str!("schema_v3.sql"),
        include_str!("schema_v4.sql"),
        include_str!("schema_v5.sql"),
    ] {
        c.execute_batch(sql).map_err(db)?;
    }
    if version >= 6 {
        c.execute_batch(include_str!("schema_v6.sql")).map_err(db)?;
    }
    if version >= 7 {
        c.execute_batch(include_str!("schema_v7.sql")).map_err(db)?;
    }
    if version >= 8 {
        c.execute_batch(include_str!("schema_v8.sql")).map_err(db)?;
    }
    if version >= 9 {
        c.execute_batch(include_str!("schema_v9.sql")).map_err(db)?;
    }
    c.pragma_update(None, "user_version", version).map_err(db)
}
fn schema(c: &Connection) -> Result<Vec<(String, String, String)>> {
    let mut s=c.prepare("SELECT type,name,sql FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' AND sql IS NOT NULL ORDER BY type,name").map_err(db)?;
    let values = s
        .query_map([], |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?)))
        .map_err(db)?
        .collect::<rusqlite::Result<Vec<_>>>()
        .map_err(db)?;
    Ok(values)
}
fn check_schema(c: &Connection) -> Result<u32> {
    let version: u32 = c
        .pragma_query_value(None, "user_version", |r| r.get(0))
        .map_err(db)?;
    if !(5..=VERSION).contains(&version) {
        return Err(invalid("Backup requires database schema v5 through v9"));
    }
    let canonical = Connection::open_in_memory().map_err(db)?;
    initialize(&canonical, version)?;
    if schema(c)? != schema(&canonical)? {
        return Err(invalid(
            "Database schema differs from the supported ARX schema",
        ));
    }
    Ok(version)
}
fn audit(c: &Connection) -> Result<BackupAudit> {
    let version = check_schema(c)?;
    let integrity: String = c
        .query_row("PRAGMA integrity_check", [], |r| r.get(0))
        .map_err(db)?;
    if integrity != "ok" {
        return Err(invalid("SQLite integrity check failed"));
    }
    let mut foreign = c.prepare("PRAGMA foreign_key_check").map_err(db)?;
    if foreign.query([]).map_err(db)?.next().map_err(db)?.is_some() {
        return Err(invalid("Foreign key integrity check failed"));
    }
    let mismatch:bool=c.query_row("SELECT EXISTS(SELECT 1 FROM service_observations s JOIN artifacts a ON a.id=s.artifact_id WHERE s.workspace_id<>a.workspace_id)",[],|r|r.get(0)).map_err(db)?;
    if mismatch {
        return Err(invalid("Service artifact crosses a workspace boundary"));
    }
    let workspace_count = c
        .query_row("SELECT count(*) FROM workspaces", [], |r| r.get(0))
        .map_err(db)?;
    let mut evidence_count = 0u64;
    let mut evidence_bytes = 0u64;
    let mut stmt = c
        .prepare("SELECT sha256,content FROM evidence_files")
        .map_err(db)?;
    let mut rows = stmt.query([]).map_err(db)?;
    while let Some(row) = rows.next().map_err(db)? {
        let expected: String = row.get(0).map_err(db)?;
        let content: Vec<u8> = row.get(1).map_err(db)?;
        if format!("{:x}", Sha256::digest(&content)) != expected {
            return Err(invalid("Evidence SHA-256 verification failed"));
        }
        evidence_count += 1;
        evidence_bytes += content.len() as u64;
    }
    Ok(BackupAudit {
        schema_version: version,
        workspace_count,
        evidence_count,
        evidence_bytes,
    })
}
struct TempFile(PathBuf);
impl Drop for TempFile {
    fn drop(&mut self) {
        for suffix in ["", "-journal", "-wal", "-shm"] {
            let mut p = self.0.as_os_str().to_os_string();
            p.push(suffix);
            let _ = fs::remove_file(PathBuf::from(p));
        }
    }
}
fn parent(path: &Path) -> Result<PathBuf> {
    let name = path
        .file_name()
        .ok_or_else(|| invalid("A destination filename is required"))?;
    let base = path
        .parent()
        .filter(|p| !p.as_os_str().is_empty())
        .unwrap_or(Path::new("."));
    Ok(base.canonicalize().map_err(io_error)?.join(name))
}
fn file_digest(path: &Path) -> Result<(String, u64)> {
    let mut f = File::open(path).map_err(io_error)?;
    let mut h = Sha256::new();
    let mut buf = [0u8; 65536];
    let mut nbytes = 0;
    loop {
        let n = f.read(&mut buf).map_err(io_error)?;
        if n == 0 {
            break;
        }
        h.update(&buf[..n]);
        nbytes += n as u64;
    }
    Ok((format!("{:x}", h.finalize()), nbytes))
}
fn portable_source(path: &Path) -> Result<Connection> {
    let m = fs::symlink_metadata(path).map_err(io_error)?;
    if !m.is_file() || m.file_type().is_symlink() {
        return Err(invalid("Backup source must be a regular file"));
    }
    for suffix in ["-wal", "-shm", "-journal"] {
        let mut p = path.as_os_str().to_os_string();
        p.push(suffix);
        if fs::symlink_metadata(PathBuf::from(p)).is_ok() {
            return Err(invalid(
                "Use a standalone ARX backup, not a live SQLite database",
            ));
        }
    }
    let c = Connection::open_with_flags(
        path,
        OpenFlags::SQLITE_OPEN_READ_ONLY | OpenFlags::SQLITE_OPEN_NO_MUTEX,
    )
    .map_err(db)?;
    c.pragma_update(None, "trusted_schema", false).map_err(db)?;
    c.pragma_update(None, "query_only", true).map_err(db)?;
    Ok(c)
}
fn copy(
    source: &mut Connection,
    output: &Path,
    selection: Option<WorkspaceId>,
) -> Result<BackupReceipt> {
    let output = parent(output)?;
    if fs::symlink_metadata(&output).is_ok() {
        return Err(invalid("Backup destination already exists"));
    }
    let tmp = output
        .parent()
        .ok_or_else(|| invalid("Missing destination parent"))?
        .join(format!(".arx-backup-{}.tmp", WorkspaceId::new()));
    let mut opts = OpenOptions::new();
    opts.write(true).create_new(true);
    #[cfg(unix)]
    {
        use std::os::unix::fs::OpenOptionsExt;
        opts.mode(0o600);
    }
    drop(opts.open(&tmp).map_err(io_error)?);
    let guard = TempFile(tmp);
    let mut dest = Connection::open(&guard.0).map_err(db)?;
    dest.pragma_update(None, "journal_mode", "DELETE")
        .map_err(db)?;
    dest.pragma_update(None, "synchronous", "FULL")
        .map_err(db)?;
    let read = source.transaction().map_err(db)?;
    let version = if let Some(w) = selection {
        let version = check_schema(&read)?;
        workspace(&read, w)?;
        version
    } else {
        audit(&read)?.schema_version
    };
    initialize(&dest, version)?;
    let write = dest
        .transaction_with_behavior(TransactionBehavior::Immediate)
        .map_err(db)?;
    let selected = selection.map(|w| w.to_string());
    let extras = if version >= 8 {
        EXTRA_TABLES
    } else if version == 7 {
        &EXTRA_TABLES[..3]
    } else if version == 6 {
        &EXTRA_TABLES[..2]
    } else {
        &[]
    };
    for table in TABLES.iter().chain(extras.iter()) {
        let column = if *table == "workspaces" {
            "id"
        } else {
            "workspace_id"
        };
        let sql = if selected.is_some() {
            format!("SELECT * FROM {table} WHERE {column}=?1")
        } else {
            format!("SELECT * FROM {table}")
        };
        let mut stmt = read.prepare(&sql).map_err(db)?;
        let count = stmt.column_count();
        let placeholders = vec!["?"; count].join(",");
        let mut insert = write
            .prepare(&format!("INSERT INTO {table} VALUES ({placeholders})"))
            .map_err(db)?;
        let mut rows = match selected.as_ref() {
            Some(w) => stmt.query([w]).map_err(db)?,
            None => stmt.query([]).map_err(db)?,
        };
        while let Some(row) = rows.next().map_err(db)? {
            let values = (0..count)
                .map(|i| row.get::<_, Value>(i))
                .collect::<rusqlite::Result<Vec<_>>>()
                .map_err(db)?;
            insert.execute(params_from_iter(values)).map_err(db)?;
        }
    }
    write.commit().map_err(db)?;
    read.commit().map_err(db)?;
    let result = audit(&dest)?;
    drop(dest);
    File::open(&guard.0)
        .map_err(io_error)?
        .sync_all()
        .map_err(io_error)?;
    let (sha256, bytes) = file_digest(&guard.0)?;
    // Same-directory hard link publishes a complete file without replacing an existing name.
    fs::hard_link(&guard.0, &output).map_err(io_error)?;
    #[cfg(unix)]
    {
        File::open(
            output
                .parent()
                .ok_or_else(|| invalid("Missing destination parent"))?,
        )
        .map_err(io_error)?
        .sync_all()
        .map_err(io_error)?;
    }
    Ok(BackupReceipt {
        path: output.to_string_lossy().into_owned(),
        sha256,
        bytes,
        audit: result,
    })
}
impl Store {
    pub fn audit_backup(&self) -> Result<BackupAudit> {
        let mut c = self.connection()?;
        let tx = c.transaction().map_err(db)?;
        let info = audit(&tx)?;
        tx.commit().map_err(db)?;
        Ok(info)
    }
    pub fn export_backup(
        &self,
        output: &Path,
        selection: Option<WorkspaceId>,
    ) -> Result<BackupReceipt> {
        copy(&mut self.connection()?, output, selection)
    }
    pub fn create_managed_backup(&self, selection: Option<WorkspaceId>) -> Result<BackupReceipt> {
        let dir = self
            .path
            .parent()
            .ok_or_else(|| invalid("Missing data directory"))?
            .join("backups");
        let mut builder = fs::DirBuilder::new();
        #[cfg(unix)]
        {
            use std::os::unix::fs::DirBuilderExt;
            builder.mode(0o700);
        }
        match builder.create(&dir) {
            Ok(()) => {}
            Err(e) if e.kind() == std::io::ErrorKind::AlreadyExists => {}
            Err(e) => return Err(io_error(e)),
        }
        let m = fs::symlink_metadata(&dir).map_err(io_error)?;
        if !m.is_dir() || m.file_type().is_symlink() {
            return Err(invalid("Unsafe backup directory"));
        }
        #[cfg(unix)]
        {
            use std::os::unix::fs::PermissionsExt;
            if m.permissions().mode() & 0o077 != 0 {
                return Err(invalid("Backup directory must be private"));
            }
        }
        self.export_backup(
            &dir.join(format!("arx-{}.sqlite3", WorkspaceId::new())),
            selection,
        )
    }
    pub fn verify_backup(path: &Path) -> Result<BackupAudit> {
        let mut c = portable_source(path)?;
        let tx = c.transaction().map_err(db)?;
        let info = audit(&tx)?;
        tx.commit().map_err(db)?;
        Ok(info)
    }
    pub fn recover_backup(source: &Path, output: &Path) -> Result<BackupReceipt> {
        let mut c = portable_source(source)?;
        copy(&mut c, output, None)
    }
}
