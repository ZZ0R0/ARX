//! User-recorded access contexts. No connections, credentials or command execution.
use super::{Result, Store, db, event, field, host_exists, invalid, parse_id, rows, workspace};
use arx_contracts::{
    ContextCheck, ContextSnapshot, HostId, ObservationId, PermissionInput, PermissionRecord,
    SessionInput, SessionRecord, WorkspaceId,
};
use rusqlite::{OptionalExtension, TransactionBehavior, params};
use serde::Deserialize;
use std::{collections::HashSet, fmt::Write};

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Rule {
    id: String,
    target: String,
    title: String,
    fields: Vec<String>,
    reference: String,
}

fn rules() -> Result<Vec<Rule>> {
    let rules: Vec<Rule> = serde_json::from_str(include_str!("context_rules.json"))
        .map_err(|_| invalid("Invalid bundled context rules"))?;
    let mut ids = HashSet::new();
    for r in &rules {
        let allowed: &[&str] = match r.target.as_str() {
            "host" => &["label", "operating_system"],
            "service" => &["protocol", "product", "version", "source"],
            "session" => &[
                "platform",
                "principal",
                "provenance",
                "permission_observation",
            ],
            _ => return Err(invalid("Unknown context rule target")),
        };
        if !ids.insert(r.id.as_str())
            || r.fields.is_empty()
            || r.fields.iter().any(|f| !allowed.contains(&f.as_str()))
        {
            return Err(invalid("Invalid bundled context rule fields"));
        }
    }
    Ok(rules)
}
fn check(
    rule: &Rule,
    host_id: HostId,
    key: &str,
    subject: String,
    facts: &[(&str, bool)],
) -> ContextCheck {
    let (present, missing): (Vec<_>, Vec<_>) = rule
        .fields
        .iter()
        .cloned()
        .partition(|f| facts.iter().any(|(k, yes)| *k == f.as_str() && *yes));
    ContextCheck {
        id: format!("{}:{}:{}", rule.id, host_id, key),
        host_id,
        subject,
        title: rule.title.clone(),
        status: if missing.is_empty() {
            "complete"
        } else {
            "missing_information"
        }
        .into(),
        missing,
        present,
        reference: rule.reference.clone(),
    }
}
fn known(s: &str) -> bool {
    !s.trim().is_empty() && !s.trim().eq_ignore_ascii_case("unknown")
}
impl Store {
    pub fn record_session(&self, w: WorkspaceId, mut input: SessionInput) -> Result<String> {
        input.label = field(&input.label, 200, true)?;
        input.platform = field(&input.platform, 200, false)?;
        input.principal = field(&input.principal, 200, false)?;
        input.provenance = field(&input.provenance, 2048, true)?;
        let id = ObservationId::new().to_string();
        let mut c = self.connection()?;
        let tx = c
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .map_err(db)?;
        host_exists(&tx, w, input.host_id)?;
        if let Some(identity) = input.identity_id.as_mut() {
            *identity = identity.parse::<ObservationId>()?.to_string();
            let valid: bool = tx.query_row("SELECT EXISTS(SELECT 1 FROM graph_entities WHERE workspace_id=?1 AND id=?2 AND kind='identity' AND archived=0 AND confidence IN ('observed','confirmed'))",params![w.to_string(),identity.as_str()],|r|r.get(0)).map_err(db)?;
            if !valid {
                return Err(invalid(
                    "Observed or confirmed identity not found in this workspace",
                ));
            }
        }
        tx.execute("INSERT INTO graph_entities(workspace_id,id,host_id,kind,label,notes,provenance,confidence) VALUES(?1,?2,?3,'session',?4,'Recorded access context',?5,'observed')",params![w.to_string(),id,input.host_id.to_string(),input.label,input.provenance]).map_err(db)?;
        tx.execute("INSERT INTO access_sessions(workspace_id,id,host_id,identity_id,label,platform,principal,provenance) VALUES(?1,?2,?3,?4,?5,?6,?7,?8)",params![w.to_string(),id,input.host_id.to_string(),input.identity_id,input.label,input.platform,input.principal,input.provenance]).map_err(db)?;
        if let Some(identity) = &input.identity_id {
            tx.execute("INSERT INTO graph_relations(workspace_id,source_id,target_id,kind,provenance) VALUES(?1,?2,?3,'associated_with',?4)",params![w.to_string(),id,identity,input.provenance]).map_err(db)?;
        }
        event(&tx, w, "session_recorded", &id)?;
        tx.commit().map_err(db)?;
        Ok(id)
    }
    pub fn close_session(&self, w: WorkspaceId, id: &str) -> Result<()> {
        let id = id.parse::<ObservationId>()?.to_string();
        let mut c = self.connection()?;
        let tx = c
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .map_err(db)?;
        let n=tx.execute("UPDATE access_sessions SET closed_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE workspace_id=?1 AND id=?2 AND closed_at IS NULL",params![w.to_string(),id]).map_err(db)?;
        if n != 1 {
            return Err(invalid("Open session not found"));
        }
        event(&tx, w, "session_closed", &id)?;
        tx.commit().map_err(db)
    }
    pub fn record_permission(&self, w: WorkspaceId, mut input: PermissionInput) -> Result<()> {
        input.session_id = input.session_id.parse::<ObservationId>()?.to_string();
        input.resource = field(&input.resource, 500, true)?;
        input.permission = field(&input.permission, 200, true)?;
        input.provenance = field(&input.provenance, 2048, true)?;
        if !matches!(input.outcome.as_str(), "allowed" | "denied" | "unknown") {
            return Err(invalid("Invalid permission outcome"));
        }
        let mut c = self.connection()?;
        let tx = c
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .map_err(db)?;
        let found = tx
            .query_row(
                "SELECT 1 FROM access_sessions WHERE workspace_id=?1 AND id=?2",
                params![w.to_string(), input.session_id],
                |r| r.get::<_, i64>(0),
            )
            .optional()
            .map_err(db)?;
        if found.is_none() {
            return Err(invalid("Session not found in this workspace"));
        }
        tx.execute("INSERT INTO permission_observations(workspace_id,session_id,resource,permission,outcome,provenance) VALUES(?1,?2,?3,?4,?5,?6)",params![w.to_string(),input.session_id,input.resource,input.permission,input.outcome,input.provenance]).map_err(db)?;
        event(
            &tx,
            w,
            "permission_observed",
            &tx.last_insert_rowid().to_string(),
        )?;
        tx.commit().map_err(db)
    }
    pub fn context_snapshot(&self, w: WorkspaceId) -> Result<ContextSnapshot> {
        let mut c = self.connection()?;
        let tx = c.transaction().map_err(db)?;
        let result = Self::context_snapshot_in(&tx, w)?;
        tx.commit().map_err(db)?;
        Ok(result)
    }
    pub(super) fn context_snapshot_in(
        tx: &rusqlite::Connection,
        w: WorkspaceId,
    ) -> Result<ContextSnapshot> {
        workspace(tx, w)?;
        let sessions = rows(
            &tx,
            "SELECT id,host_id,identity_id,label,platform,principal,provenance,opened_at,closed_at FROM access_sessions WHERE workspace_id=?1 ORDER BY opened_at,id",
            w,
            |r| {
                Ok(SessionRecord {
                    id: r.get(0)?,
                    data: SessionInput {
                        host_id: parse_id(r, 1)?,
                        identity_id: r.get(2)?,
                        label: r.get(3)?,
                        platform: r.get(4)?,
                        principal: r.get(5)?,
                        provenance: r.get(6)?,
                    },
                    opened_at: r.get(7)?,
                    closed_at: r.get(8)?,
                })
            },
        )?;
        let permissions = rows(
            &tx,
            "SELECT id,session_id,resource,permission,outcome,provenance,created_at FROM permission_observations WHERE workspace_id=?1 ORDER BY id",
            w,
            |r| {
                Ok(PermissionRecord {
                    id: r.get(0)?,
                    data: PermissionInput {
                        session_id: r.get(1)?,
                        resource: r.get(2)?,
                        permission: r.get(3)?,
                        outcome: r.get(4)?,
                        provenance: r.get(5)?,
                    },
                    created_at: r.get(6)?,
                })
            },
        )?;
        let hosts = rows(
            &tx,
            "SELECT id,address,label,os FROM hosts WHERE workspace_id=?1 ORDER BY id",
            w,
            |r| {
                Ok(arx_contracts::Host {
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
                Ok(arx_contracts::Service {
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
        let mut checks = Vec::new();
        let permission_sessions: HashSet<&str> = permissions
            .iter()
            .filter(|p| p.data.outcome != "unknown")
            .map(|p| p.data.session_id.as_str())
            .collect();
        for rule in rules()? {
            match rule.target.as_str() {
                "host" => {
                    for h in &hosts {
                        checks.push(check(
                            &rule,
                            h.id,
                            "host",
                            h.address.clone(),
                            &[
                                ("label", known(&h.label)),
                                ("operating_system", known(&h.os)),
                            ],
                        ));
                    }
                }
                "service" => {
                    for s in &services {
                        let key = format!("{}/{}", s.port, s.transport);
                        checks.push(check(
                            &rule,
                            s.host_id,
                            &key,
                            format!("{} {}", key, s.name),
                            &[
                                ("protocol", known(&s.name)),
                                ("product", known(&s.product)),
                                ("version", known(&s.version)),
                                ("source", known(&s.source)),
                            ],
                        ));
                    }
                }
                "session" => {
                    for s in &sessions {
                        checks.push(check(
                            &rule,
                            s.data.host_id,
                            &s.id,
                            s.data.label.clone(),
                            &[
                                ("platform", known(&s.data.platform)),
                                ("principal", known(&s.data.principal)),
                                ("provenance", known(&s.data.provenance)),
                                (
                                    "permission_observation",
                                    permission_sessions.contains(s.id.as_str()),
                                ),
                            ],
                        ));
                    }
                }
                _ => return Err(invalid("Unknown context rule target")),
            }
        }
        Ok(ContextSnapshot {
            schema_version: 1,
            sessions,
            permissions,
            checks,
        })
    }
    pub fn context_markdown(&self, w: WorkspaceId) -> Result<String> {
        Ok(Self::context_markdown_from(&self.context_snapshot(w)?))
    }
    pub(super) fn context_markdown_from(ctx: &ContextSnapshot) -> String {
        let mut out = String::from("\n## Recorded access contexts\n\n");
        use super::report::safe;
        for s in &ctx.sessions {
            let _ = writeln!(
                out,
                "### {}\n\nHost ID: {}\n\nPlatform: {}\n\nPrincipal: {}\n\nSource: {}\n\nRecorded: {} — Closed: {}\n",
                safe(&s.data.label),
                s.data.host_id,
                safe(&s.data.platform),
                safe(&s.data.principal),
                safe(&s.data.provenance),
                safe(&s.opened_at),
                safe(s.closed_at.as_deref().unwrap_or("not recorded"))
            );
            for p in ctx.permissions.iter().filter(|p| p.data.session_id == s.id) {
                let _ = writeln!(
                    out,
                    "- {} — {} — {} — {} (source: {})",
                    safe(&p.data.resource),
                    safe(&p.data.permission),
                    safe(&p.data.outcome),
                    safe(&p.created_at),
                    safe(&p.data.provenance)
                );
            }
        }
        out
    }
}
