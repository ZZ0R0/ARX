//! Local transactional assessment store. No network or tool execution.
#![forbid(unsafe_code)]
mod artifact_review;
mod backup;
mod catalog;
mod context;
mod fact_intake;
mod graph;
mod graph_edit;
mod inventory_formats;
mod library;
mod nmap;
mod nvd_reference;
mod privacy;
mod private_notes;
pub use private_notes::PrivateNote;
mod report;
mod report_drafts;
mod review;
mod review_registry;
mod review_templates;
mod review_workflow;
mod studio;
pub use review_workflow::{WorkflowHistory, WorkflowNode, WorkflowProjection, evaluate_workflow};
mod public_key;
mod service_history;
use arx_contracts::{
    AppError, ErrorCode, Event, Finding, Host, HostId, ImportSummary, Observation, Service,
    WORKBENCH_SCHEMA_VERSION, Workspace, WorkspaceId, WorkspaceSnapshot,
};
pub use public_key::inspect_ssh_public_key;
pub use report::{graph_markdown, markdown};
pub use review_registry::{
    ReviewCatalog, ReviewProjection, evaluate_review, install_review_pack,
    install_review_pack_checked, preview_review_pack, review_catalog, review_pack_files,
    set_review_pack_enabled,
};
use rusqlite::{Connection, OptionalExtension, TransactionBehavior, params};
use std::{
    net::IpAddr,
    path::{Path, PathBuf},
    time::Duration,
};

type Result<T> = std::result::Result<T, AppError>;
fn db(_: rusqlite::Error) -> AppError {
    AppError::new(
        ErrorCode::Internal,
        "SQLite operation failed (check database permissions, integrity and available space)",
    )
}
fn invalid(message: &str) -> AppError {
    AppError::new(ErrorCode::InvalidInput, message)
}
fn field(value: &str, max: usize, required: bool) -> Result<String> {
    let v = value.trim();
    if v.len() > max || (required && v.is_empty()) || v.contains('\0') {
        return Err(invalid("Invalid field: empty, too long or contains NUL"));
    }
    Ok(v.to_owned())
}
fn parse_id<T: std::str::FromStr>(row: &rusqlite::Row<'_>, col: usize) -> rusqlite::Result<T> {
    let s: String = row.get(col)?;
    s.parse().map_err(|_| rusqlite::Error::InvalidQuery)
}
fn event(c: &Connection, w: WorkspaceId, kind: &str, detail: &str) -> Result<()> {
    c.execute(
        "INSERT INTO events(workspace_id,kind,detail) VALUES (?1,?2,?3)",
        params![w.to_string(), kind, detail],
    )
    .map_err(db)?;
    Ok(())
}
fn workspace(c: &Connection, w: WorkspaceId) -> Result<Workspace> {
    c.query_row(
        "SELECT id,name,created_at FROM workspaces WHERE id=?1",
        [w.to_string()],
        |r| {
            Ok(Workspace {
                id: parse_id(r, 0)?,
                name: r.get(1)?,
                created_at: r.get(2)?,
            })
        },
    )
    .optional()
    .map_err(db)?
    .ok_or_else(|| invalid("Workspace not found"))
}
fn host_exists(c: &Connection, w: WorkspaceId, h: HostId) -> Result<()> {
    if !c
        .query_row(
            "SELECT EXISTS(SELECT 1 FROM hosts WHERE workspace_id=?1 AND id=?2)",
            params![w.to_string(), h.to_string()],
            |r| r.get::<_, bool>(0),
        )
        .map_err(db)?
    {
        return Err(invalid("Host not found in this workspace"));
    }
    Ok(())
}
fn rows<T, F>(c: &Connection, sql: &str, w: WorkspaceId, f: F) -> Result<Vec<T>>
where
    F: FnMut(&rusqlite::Row<'_>) -> rusqlite::Result<T>,
{
    let mut stmt = c.prepare(sql).map_err(db)?;
    let collected = stmt
        .query_map([w.to_string()], f)
        .map_err(db)?
        .collect::<rusqlite::Result<Vec<_>>>()
        .map_err(db)?;
    Ok(collected)
}
#[derive(Clone)]
pub struct Store {
    path: PathBuf,
}
/// A consistent local read model; all three views originate in one SQLite transaction.
#[derive(serde::Serialize)]
pub struct AssessmentSnapshot {
    pub schema_version: u32,
    pub inventory: WorkspaceSnapshot,
    pub graph: arx_contracts::GraphSnapshot,
    pub access: arx_contracts::ContextSnapshot,
}
impl Store {
    pub fn open(data_dir: &Path) -> Result<Self> {
        privacy::private_directory(data_dir)?;
        let path = data_dir.join("workbench.sqlite3");
        privacy::prepare_database(&path)?;
        let store = Self { path };
        let mut c = store.connection()?;
        c.pragma_update(None, "journal_mode", "WAL").map_err(db)?;
        let tx = c
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .map_err(db)?;
        let version: i64 = tx
            .pragma_query_value(None, "user_version", |r| r.get(0))
            .map_err(db)?;
        if !(0..=9).contains(&version) {
            return Err(AppError::new(
                ErrorCode::UnsupportedSchema,
                "Unsupported database schema",
            ));
        }
        if version == 0 {
            tx.execute_batch(include_str!("schema.sql")).map_err(db)?;
        }
        if version < 2 {
            tx.execute_batch(include_str!("schema_v2.sql"))
                .map_err(db)?;
            tx.pragma_update(None, "user_version", 2).map_err(db)?;
        }
        if version < 3 {
            tx.execute_batch(include_str!("schema_v3.sql"))
                .map_err(db)?;
            tx.pragma_update(None, "user_version", 3).map_err(db)?;
        }
        if version < 4 {
            tx.execute_batch(include_str!("schema_v4.sql"))
                .map_err(db)?;
            tx.pragma_update(None, "user_version", 4).map_err(db)?;
        }
        if version < 5 {
            tx.execute_batch(include_str!("schema_v5.sql"))
                .map_err(db)?;
            tx.pragma_update(None, "user_version", 5).map_err(db)?;
        }
        if version < 6 {
            tx.execute_batch(include_str!("schema_v6.sql"))
                .map_err(db)?;
            tx.pragma_update(None, "user_version", 6).map_err(db)?;
        }
        if version < 7 {
            tx.execute_batch(include_str!("schema_v7.sql"))
                .map_err(db)?;
            tx.pragma_update(None, "user_version", 7).map_err(db)?;
        }
        if version < 8 {
            tx.execute_batch(include_str!("schema_v8.sql"))
                .map_err(db)?;
            tx.pragma_update(None, "user_version", 8).map_err(db)?;
        }
        if version < 9 {
            tx.execute_batch(include_str!("schema_v9.sql"))
                .map_err(db)?;
            tx.pragma_update(None, "user_version", 9).map_err(db)?;
        }
        tx.commit().map_err(db)?;
        Ok(store)
    }
    fn connection(&self) -> Result<Connection> {
        match std::fs::symlink_metadata(&self.path) {
            Ok(m) if !m.is_file() || m.file_type().is_symlink() => {
                return Err(invalid("Database must be a regular file"));
            }
            Ok(_) => {}
            Err(_) => return Err(invalid("Cannot inspect existing database path")),
        }
        let c = Connection::open(&self.path).map_err(db)?;
        c.busy_timeout(Duration::from_secs(5)).map_err(db)?;
        c.pragma_update(None, "foreign_keys", true).map_err(db)?;
        c.pragma_update(None, "synchronous", "FULL").map_err(db)?;
        Ok(c)
    }
    pub fn list(&self) -> Result<Vec<Workspace>> {
        let c = self.connection()?;
        let mut s = c
            .prepare("SELECT id,name,created_at FROM workspaces ORDER BY created_at DESC,id")
            .map_err(db)?;
        let v = s
            .query_map([], |r| {
                Ok(Workspace {
                    id: parse_id(r, 0)?,
                    name: r.get(1)?,
                    created_at: r.get(2)?,
                })
            })
            .map_err(db)?
            .collect::<rusqlite::Result<Vec<_>>>()
            .map_err(db)?;
        Ok(v)
    }
    pub fn create(&self, name: &str) -> Result<Workspace> {
        let name = field(name, 200, true)?;
        let w = WorkspaceId::new();
        let mut c = self.connection()?;
        let tx = c
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .map_err(db)?;
        tx.execute(
            "INSERT INTO workspaces(id,name) VALUES(?1,?2)",
            params![w.to_string(), name],
        )
        .map_err(db)?;
        event(&tx, w, "workspace_created", "")?;
        let result = workspace(&tx, w)?;
        tx.commit().map_err(db)?;
        Ok(result)
    }
    pub fn add_host(&self, w: WorkspaceId, address: &str, label: &str, os: &str) -> Result<Host> {
        let address = address
            .trim()
            .parse::<IpAddr>()
            .map_err(|_| invalid("Enter an IPv4 or IPv6 address"))?
            .to_string();
        let label = field(label, 200, false)?;
        let os = field(os, 200, false)?;
        let mut c = self.connection()?;
        let tx = c
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .map_err(db)?;
        workspace(&tx, w)?;
        if tx
            .query_row(
                "SELECT EXISTS(SELECT 1 FROM hosts WHERE workspace_id=?1 AND address=?2)",
                params![w.to_string(), address],
                |r| r.get::<_, bool>(0),
            )
            .map_err(db)?
        {
            return Err(invalid("Address already registered in this workspace"));
        }
        let h = Host {
            id: HostId::new(),
            address,
            label,
            os,
        };
        tx.execute(
            "INSERT INTO hosts(id,workspace_id,address,label,os) VALUES(?1,?2,?3,?4,?5)",
            params![h.id.to_string(), w.to_string(), h.address, h.label, h.os],
        )
        .map_err(db)?;
        event(&tx, w, "host_registered", &h.id.to_string())?;
        tx.commit().map_err(db)?;
        Ok(h)
    }
    /// Register an explicit list of literal IPs, without probing or automatically importing any data.
    pub fn register_hosts(
        &self,
        w: WorkspaceId,
        addresses: &[String],
    ) -> Result<serde_json::Value> {
        use std::collections::BTreeSet;
        if addresses.is_empty() || addresses.len() > 256 {
            return Err(invalid("Enter 1–256 literal IP addresses"));
        }
        let mut normalized = BTreeSet::new();
        for value in addresses {
            if value.len() > 128 {
                return Err(invalid("IP address exceeds size limit"));
            }
            let addr = value
                .trim()
                .parse::<IpAddr>()
                .map_err(|_| invalid("Every entry must be a literal IPv4 or IPv6 address"))?
                .to_string();
            if !normalized.insert(addr) {
                return Err(invalid("Duplicate address in registration list"));
            }
        }
        let mut c = self.connection()?;
        let tx = c
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .map_err(db)?;
        workspace(&tx, w)?;
        let mut added = Vec::new();
        let mut existing = 0usize;
        for address in normalized {
            if tx
                .query_row(
                    "SELECT EXISTS(SELECT 1 FROM hosts WHERE workspace_id=?1 AND address=?2)",
                    params![w.to_string(), address],
                    |r| r.get::<_, bool>(0),
                )
                .map_err(db)?
            {
                existing += 1;
                continue;
            }
            let id = HostId::new();
            tx.execute(
                "INSERT INTO hosts(id,workspace_id,address,label,os) VALUES(?1,?2,?3,'','')",
                params![id.to_string(), w.to_string(), address],
            )
            .map_err(db)?;
            event(&tx, w, "host_registered", &id.to_string())?;
            added.push(serde_json::json!({"id":id.to_string(),"address":address}));
        }
        tx.commit().map_err(db)?;
        Ok(serde_json::json!({"added":added,"existing":existing}))
    }
    pub fn update_host(&self, w: WorkspaceId, h: HostId, label: &str, os: &str) -> Result<()> {
        let label = field(label, 200, false)?;
        let os = field(os, 200, false)?;
        let mut c = self.connection()?;
        let tx = c
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .map_err(db)?;
        host_exists(&tx, w, h)?;
        tx.execute(
            "UPDATE hosts SET label=?1,os=?2 WHERE workspace_id=?3 AND id=?4",
            params![label, os, w.to_string(), h.to_string()],
        )
        .map_err(db)?;
        event(&tx, w, "host_updated", &h.to_string())?;
        tx.commit().map_err(db)
    }
    pub fn add_service(&self, w: WorkspaceId, s: Service) -> Result<()> {
        if s.port == 0
            || !matches!(s.transport.as_str(), "tcp" | "udp" | "sctp")
            || !matches!(
                s.state.as_str(),
                "open"
                    | "closed"
                    | "filtered"
                    | "unfiltered"
                    | "open|filtered"
                    | "closed|filtered"
                    | "unknown"
            )
        {
            return Err(invalid("Invalid port, transport or state"));
        }
        let name = field(&s.name, 512, false)?;
        let product = field(&s.product, 512, false)?;
        let version = field(&s.version, 512, false)?;
        let mut c = self.connection()?;
        let tx = c
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .map_err(db)?;
        host_exists(&tx, w, s.host_id)?;
        tx.execute("INSERT INTO service_observations(workspace_id,host_id,transport,port,name,product,version,state,source) VALUES(?1,?2,?3,?4,?5,?6,?7,?8,'manual')",params![w.to_string(),s.host_id.to_string(),s.transport,s.port,name,product,version,s.state]).map_err(db)?;
        event(&tx, w, "service_observed", &s.host_id.to_string())?;
        tx.commit().map_err(db)
    }
    pub fn observe(&self, w: WorkspaceId, h: HostId, text: &str) -> Result<()> {
        let text = field(text, 32768, true)?;
        let mut c = self.connection()?;
        let tx = c
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .map_err(db)?;
        host_exists(&tx, w, h)?;
        tx.execute(
            "INSERT INTO observations(workspace_id,host_id,text) VALUES(?1,?2,?3)",
            params![w.to_string(), h.to_string(), text],
        )
        .map_err(db)?;
        event(&tx, w, "observation_recorded", &h.to_string())?;
        tx.commit().map_err(db)
    }
    /// Append a reviewed batch of plain-text observations, or none on any error.
    pub fn observe_batch(
        &self,
        w: WorkspaceId,
        h: HostId,
        source: &str,
        entries: Vec<String>,
    ) -> Result<usize> {
        if entries.is_empty() || entries.len() > 100 {
            return Err(invalid("Provide 1 to 100 observations"));
        }
        let source = field(source, 512, true)?;
        let entries = entries
            .iter()
            .map(|text| field(text, 4096, true))
            .collect::<Result<Vec<_>>>()?;
        let count = entries.len();
        let mut c = self.connection()?;
        let tx = c
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .map_err(db)?;
        host_exists(&tx, w, h)?;
        for entry in entries {
            let text = format!("Source: {}\n{}", source, entry);
            tx.execute(
                "INSERT INTO observations(workspace_id,host_id,text) VALUES(?1,?2,?3)",
                params![w.to_string(), h.to_string(), text],
            )
            .map_err(db)?;
        }
        event(
            &tx,
            w,
            "observations_recorded",
            &format!("{}: {} observations", h, count),
        )?;
        tx.commit().map_err(db)?;
        Ok(count)
    }
    pub fn finding(
        &self,
        w: WorkspaceId,
        h: HostId,
        title: &str,
        severity: &str,
        evidence: &str,
        remediation: &str,
    ) -> Result<()> {
        if !matches!(severity, "info" | "low" | "medium" | "high" | "critical") {
            return Err(invalid("Invalid severity"));
        }
        let title = field(title, 200, true)?;
        let evidence = field(evidence, 32768, true)?;
        let remediation = field(remediation, 32768, true)?;
        let mut c = self.connection()?;
        let tx = c
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .map_err(db)?;
        host_exists(&tx, w, h)?;
        tx.execute("INSERT INTO findings(workspace_id,host_id,title,severity,evidence,remediation) VALUES(?1,?2,?3,?4,?5,?6)",params![w.to_string(),h.to_string(),title,severity,evidence,remediation]).map_err(db)?;
        event(&tx, w, "finding_recorded", &h.to_string())?;
        tx.commit().map_err(db)
    }
    pub fn import_nmap(&self, w: WorkspaceId, xml: &str) -> Result<ImportSummary> {
        self.import_scan(w, xml, "xml")
    }
    pub fn preview_scan(
        &self,
        w: WorkspaceId,
        raw: &str,
        format: &str,
    ) -> Result<serde_json::Value> {
        let scan = nmap::parse_format(raw, format)?;
        let current = self.snapshot(w)?;
        let mut hosts = Vec::new();
        let previous: std::collections::BTreeMap<_, _> = current
            .services
            .iter()
            .map(|s| ((s.host_id.to_string(), s.transport.clone(), s.port), s))
            .collect();
        let mut count = 0usize;
        let registered: std::collections::BTreeMap<_, _> = current
            .hosts
            .iter()
            .map(|h| (h.address.as_str(), h.id.to_string()))
            .collect();
        for sh in scan {
            let matched: std::collections::BTreeSet<_> = sh
                .addresses
                .iter()
                .filter_map(|a| registered.get(a.to_string().as_str()).cloned())
                .collect();
            let host_id = if matched.len() == 1 {
                matched.iter().next().cloned()
            } else {
                None
            };
            let services:Vec<_>=sh.services.iter().map(|s|serde_json::json!({"transport":s.transport,"port":s.port,"state":s.state,"name":s.name,"product":s.product,"version":s.version,"previous":host_id.as_ref().and_then(|id|previous.get(&(id.clone(),s.transport.clone(),s.port)).copied())})).collect();
            count += services.len();
            hosts.push(serde_json::json!({"addresses":sh.addresses.iter().map(ToString::to_string).collect::<Vec<_>>(),"host_id":host_id,"match_status":if matched.is_empty(){"unregistered"}else if matched.len()>1{"ambiguous"}else{"matched"},"services":services}));
        }
        let revision = current
            .events
            .first()
            .map(|e| e.id.to_string())
            .unwrap_or_else(|| "0".into());
        use sha2::{Digest, Sha256};
        let digest = format!(
            "{:x}",
            Sha256::digest([format.as_bytes(), b"\0", raw.as_bytes()].concat())
        );
        Ok(
            serde_json::json!({"hosts":hosts,"service_count":count,"format":format,"revision":revision,"digest":digest}),
        )
    }
    pub fn import_scan(&self, w: WorkspaceId, raw: &str, format: &str) -> Result<ImportSummary> {
        self.import_scan_checked(w, raw, format, None, None)
    }
    pub fn import_scan_checked(
        &self,
        w: WorkspaceId,
        raw: &str,
        format: &str,
        revision: Option<&str>,
        digest: Option<&str>,
    ) -> Result<ImportSummary> {
        self.import_scan_selection(w, raw, format, revision, digest, None)
    }
    /// Import only explicitly selected, already registered hosts. All checks and writes share a transaction.
    pub fn import_scan_selection(
        &self,
        w: WorkspaceId,
        raw: &str,
        format: &str,
        revision: Option<&str>,
        digest: Option<&str>,
        selected: Option<&[String]>,
    ) -> Result<ImportSummary> {
        use sha2::{Digest, Sha256};
        use std::collections::BTreeSet;
        let selected = if let Some(ids) = selected {
            if revision.is_none() || digest.is_none() || ids.is_empty() || ids.len() > 4096 {
                return Err(invalid(
                    "Select 1–4096 registered hosts from a current preview",
                ));
            }
            let unique: BTreeSet<_> = ids.iter().map(String::as_str).collect();
            if unique.len() != ids.len() || ids.iter().any(|id| id.len() > 128) {
                return Err(invalid("Duplicate or invalid selected host"));
            }
            Some(unique)
        } else {
            None
        };
        let mut imported_ids = BTreeSet::<String>::new();
        if let Some(expected) = digest {
            if expected
                != format!(
                    "{:x}",
                    Sha256::digest([format.as_bytes(), b"\0", raw.as_bytes()].concat())
                )
            {
                return Err(invalid("Import content changed; preview again"));
            }
        }
        let scan = nmap::parse_format(raw, format)?;
        let mut c = self.connection()?;
        let tx = c
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .map_err(db)?;
        workspace(&tx, w)?;
        if let Some(expected) = revision {
            let current: i64 = tx
                .query_row(
                    "SELECT COALESCE(MAX(id),0) FROM events WHERE workspace_id=?1",
                    [w.to_string()],
                    |r| r.get(0),
                )
                .map_err(db)?;
            if expected != current.to_string() {
                return Err(invalid("Assessment changed since preview; preview again"));
            }
        }
        let mut matched = 0;
        let mut skipped = 0;
        let mut count = 0;
        let (kind, source) = match format {
            "xml" => ("nmap_xml", "nmap"),
            "text" => ("nmap_text", "nmap_text"),
            "json" => ("inventory_json", "inventory_json"),
            "tsv" => ("inventory_tsv", "inventory_tsv"),
            _ => return Err(invalid("Unknown inventory format")),
        };
        tx.execute(
            "INSERT INTO artifacts(workspace_id,kind,content) VALUES(?1,?2,?3)",
            params![w.to_string(), kind, raw],
        )
        .map_err(db)?;
        let artifact = tx.last_insert_rowid();
        for sh in scan {
            let mut ids = Vec::new();
            for addr in sh.addresses {
                let h = tx
                    .query_row(
                        "SELECT id FROM hosts WHERE workspace_id=?1 AND address=?2",
                        params![w.to_string(), addr.to_string()],
                        |r| parse_id::<HostId>(r, 0),
                    )
                    .optional()
                    .map_err(db)?;
                if let Some(h) = h {
                    if !ids.contains(&h) {
                        ids.push(h);
                    }
                }
            }
            if ids.len() != 1 {
                skipped += 1;
                continue;
            }
            let id = ids[0].to_string();
            if selected
                .as_ref()
                .is_some_and(|set| !set.contains(id.as_str()))
            {
                skipped += 1;
                continue;
            }
            imported_ids.insert(id);
            matched += 1;
            for s in sh.services {
                tx.execute("INSERT INTO service_observations(workspace_id,host_id,transport,port,name,product,version,state,source,artifact_id) VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)",params![w.to_string(),ids[0].to_string(),s.transport,s.port,s.name,s.product,s.version,s.state,source,artifact]).map_err(db)?;
                count += 1;
            }
        }
        if selected
            .as_ref()
            .is_some_and(|set| set.iter().any(|id| !imported_ids.contains(*id)))
        {
            return Err(invalid(
                "A selected host no longer matches an unambiguous report block; preview again",
            ));
        }
        if matched == 0 {
            return Err(invalid("No unambiguous in-scope host matched the scan"));
        }
        event(
            &tx,
            w,
            if matches!(format, "xml" | "text") {
                "nmap_imported"
            } else {
                "inventory_imported"
            },
            &format!(
                "format={format}; artifact={artifact}; hosts={matched}; services={count}; skipped={skipped}"
            ),
        )?;
        tx.commit().map_err(db)?;
        Ok(ImportSummary {
            matched_hosts: matched,
            imported_services: count,
            skipped_hosts: skipped,
            artifact_id: artifact,
        })
    }
    pub fn snapshot(&self, w: WorkspaceId) -> Result<WorkspaceSnapshot> {
        let mut c = self.connection()?;
        let tx = c.transaction().map_err(db)?;
        let result = Self::snapshot_in(&tx, w)?;
        tx.commit().map_err(db)?;
        Ok(result)
    }
    pub fn assessment_snapshot(&self, w: WorkspaceId) -> Result<AssessmentSnapshot> {
        let mut c = self.connection()?;
        let tx = c.transaction().map_err(db)?;
        let inventory = Self::snapshot_in(&tx, w)?;
        let graph = Self::graph_snapshot_in(&tx, w)?;
        let access = Self::context_snapshot_in(&tx, w)?;
        tx.commit().map_err(db)?;
        Ok(AssessmentSnapshot {
            schema_version: 1,
            inventory,
            graph,
            access,
        })
    }
    /// Generate all report sections from a single read transaction.
    pub fn assessment_report(&self, w: WorkspaceId) -> Result<String> {
        let mut c = self.connection()?;
        let tx = c.transaction().map_err(db)?;
        let inventory = Self::snapshot_in(&tx, w)?;
        let graph = Self::graph_snapshot_in(&tx, w)?;
        let access = Self::context_snapshot_in(&tx, w)?;
        let evidence = Self::evidence_list_in(&tx, w)?;
        tx.commit().map_err(db)?;
        Ok(markdown(&inventory)
            + &graph_markdown(&graph)
            + &Self::evidence_markdown_from(&evidence)
            + &Self::context_markdown_from(&access))
    }
    fn snapshot_in(tx: &Connection, w: WorkspaceId) -> Result<WorkspaceSnapshot> {
        let workspace = workspace(tx, w)?;
        let hosts = rows(
            &tx,
            "SELECT id,address,label,os FROM hosts WHERE workspace_id=?1 ORDER BY address",
            w,
            |r| {
                Ok(Host {
                    id: parse_id(r, 0)?,
                    address: r.get(1)?,
                    label: r.get(2)?,
                    os: r.get(3)?,
                })
            },
        )?;
        let services = rows(
            &tx,
            "SELECT host_id,transport,port,name,product,version,state,source FROM current_services WHERE workspace_id=?1 ORDER BY host_id,transport,port",
            w,
            |r| {
                Ok(Service {
                    host_id: parse_id(r, 0)?,
                    transport: r.get(1)?,
                    port: r.get(2)?,
                    name: r.get(3)?,
                    product: r.get(4)?,
                    version: r.get(5)?,
                    state: r.get(6)?,
                    source: r.get(7)?,
                })
            },
        )?;
        let observations = rows(
            &tx,
            "SELECT id,host_id,text,created_at FROM observations WHERE workspace_id=?1 ORDER BY id DESC",
            w,
            |r| {
                Ok(Observation {
                    id: r.get(0)?,
                    host_id: parse_id(r, 1)?,
                    text: r.get(2)?,
                    created_at: r.get(3)?,
                })
            },
        )?;
        let findings = rows(
            &tx,
            "SELECT id,host_id,title,severity,evidence,remediation,created_at FROM findings WHERE workspace_id=?1 ORDER BY id DESC",
            w,
            |r| {
                Ok(Finding {
                    id: r.get(0)?,
                    host_id: parse_id(r, 1)?,
                    title: r.get(2)?,
                    severity: r.get(3)?,
                    evidence: r.get(4)?,
                    remediation: r.get(5)?,
                    created_at: r.get(6)?,
                })
            },
        )?;
        let events = rows(
            &tx,
            "SELECT id,kind,detail,created_at FROM events WHERE workspace_id=?1 ORDER BY id DESC LIMIT 500",
            w,
            |r| {
                Ok(Event {
                    id: r.get(0)?,
                    kind: r.get(1)?,
                    detail: r.get(2)?,
                    created_at: r.get(3)?,
                })
            },
        )?;
        let review_items = review::derive(&hosts, &services, &observations);
        Ok(WorkspaceSnapshot {
            schema_version: WORKBENCH_SCHEMA_VERSION,
            workspace,
            hosts,
            services,
            observations,
            findings,
            events,
            review_items,
        })
    }
}
