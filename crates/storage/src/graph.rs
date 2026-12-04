//! Durable, user-authored knowledge and investigation records.
use super::{Result, Store, db, event, field, host_exists, invalid, parse_id, rows, workspace};
use arx_contracts::{
    EntityInput, GraphEntity, GraphRelation, GraphSnapshot, HostId, Investigation,
    InvestigationInput, ObservationId, RelationInput, WorkspaceId,
};
use rusqlite::{OptionalExtension, TransactionBehavior, params};

pub(super) fn validate_metadata_kind(
    kind: Option<&str>,
    entity_kind: &str,
    endpoint: Option<&str>,
) -> Result<()> {
    if let Some(k) = kind {
        if !matches!(k, "http" | "certificate" | "dns-soa" | "ssh-fingerprint")
            || entity_kind != "other"
            || endpoint.is_none()
        {
            return Err(invalid(
                "Metadata requires a supported type and explicit endpoint",
            ));
        }
    }
    Ok(())
}

pub(super) fn endpoint_anchor(
    c: &rusqlite::Connection,
    w: WorkspaceId,
    h: HostId,
    endpoint: Option<&str>,
) -> Result<Option<i64>> {
    let Some(endpoint) = endpoint else {
        return Ok(None);
    };
    let (transport, port) = endpoint
        .split_once(':')
        .ok_or_else(|| invalid("Invalid endpoint"))?;
    let port = port
        .parse::<u16>()
        .map_err(|_| invalid("Invalid endpoint port"))?;
    if port == 0
        || !matches!(transport, "tcp" | "udp" | "sctp")
        || endpoint != format!("{transport}:{port}")
    {
        return Err(invalid("Invalid endpoint"));
    }
    let id=c.query_row("SELECT id FROM current_services WHERE workspace_id=?1 AND host_id=?2 AND transport=?3 AND port=?4",params![w.to_string(),h.to_string(),transport,port],|r|r.get::<_,i64>(0)).optional().map_err(db)?.ok_or_else(||invalid("Endpoint is not registered on this machine"))?;
    Ok(Some(id))
}

impl Store {
    pub fn graph_snapshot(&self, w: WorkspaceId) -> Result<GraphSnapshot> {
        let mut c = self.connection()?;
        let tx = c.transaction().map_err(db)?;
        let result = Self::graph_snapshot_in(&tx, w)?;
        tx.commit().map_err(db)?;
        Ok(result)
    }
    pub(super) fn graph_snapshot_in(
        tx: &rusqlite::Connection,
        w: WorkspaceId,
    ) -> Result<GraphSnapshot> {
        workspace(tx, w)?;
        let entities = rows(
            &tx,
            "SELECT e.id,e.host_id,e.kind,e.label,e.notes,e.provenance,e.confidence,e.created_at,e.revision,e.archived,CASE WHEN s.id IS NOT NULL THEN s.transport || ':' || s.port END,e.metadata_kind FROM graph_entities e LEFT JOIN service_observations s ON s.id=e.service_observation_id WHERE e.workspace_id=?1 ORDER BY e.created_at,e.id",
            w,
            |r| {
                let host_id = if r.get::<_, Option<String>>(1)?.is_some() {
                    Some(parse_id::<HostId>(r, 1)?)
                } else {
                    None
                };
                Ok(GraphEntity {
                    id: r.get(0)?,
                    data: EntityInput {
                        host_id,
                        endpoint: r.get(10)?,
                        metadata_kind: r.get(11)?,
                        kind: r.get(2)?,
                        label: r.get(3)?,
                        notes: r.get(4)?,
                        provenance: r.get(5)?,
                        confidence: r.get(6)?,
                    },
                    created_at: r.get(7)?,
                    revision: r.get(8)?,
                    archived: r.get(9)?,
                })
            },
        )?;
        let relations = rows(
            &tx,
            "SELECT id,source_id,target_id,kind,provenance,created_at FROM graph_relations WHERE workspace_id=?1 ORDER BY id",
            w,
            |r| {
                Ok(GraphRelation {
                    id: r.get(0)?,
                    data: RelationInput {
                        source_id: r.get(1)?,
                        target_id: r.get(2)?,
                        kind: r.get(3)?,
                        provenance: r.get(4)?,
                    },
                    created_at: r.get(5)?,
                })
            },
        )?;
        let investigations = rows(
            &tx,
            "SELECT i.id,i.host_id,i.title,i.notes,i.status,i.result,i.created_at,r.pack_id,r.entry_id,r.revision,r.pack_sha256,r.entry_title,r.reference FROM investigations i LEFT JOIN investigation_references r ON r.workspace_id=i.workspace_id AND r.investigation_id=i.id WHERE i.workspace_id=?1 ORDER BY i.id DESC",
            w,
            |r| {
                let host_id = if r.get::<_, Option<String>>(1)?.is_some() {
                    Some(parse_id::<HostId>(r, 1)?)
                } else {
                    None
                };
                let reference = if let Some(pack_id) = r.get::<_, Option<String>>(7)? {
                    Some(arx_contracts::ReferenceOrigin {
                        pack_id,
                        entry_id: r.get(8)?,
                        revision: r.get(9)?,
                        pack_sha256: r.get(10)?,
                        entry_title: r.get(11)?,
                        reference: r.get(12)?,
                    })
                } else {
                    None
                };
                Ok(Investigation {
                    id: r.get(0)?,
                    host_id,
                    title: r.get(2)?,
                    notes: r.get(3)?,
                    status: r.get(4)?,
                    result: r.get(5)?,
                    created_at: r.get(6)?,
                    reference,
                })
            },
        )?;
        let positions = rows(
            &tx,
            "SELECT node_id,x,y FROM graph_positions WHERE workspace_id=?1 ORDER BY node_id",
            w,
            |r| {
                Ok(arx_contracts::GraphPosition {
                    node_id: r.get(0)?,
                    x: r.get(1)?,
                    y: r.get(2)?,
                })
            },
        )?;
        Ok(GraphSnapshot {
            schema_version: 1,
            entities,
            relations,
            investigations,
            positions,
        })
    }
    pub fn add_entity(&self, w: WorkspaceId, input: EntityInput) -> Result<String> {
        if !matches!(
            input.kind.as_str(),
            "identity"
                | "group"
                | "domain"
                | "application"
                | "share"
                | "file"
                | "configuration"
                | "session"
                | "privilege"
                | "network"
                | "other"
        ) || !matches!(
            input.confidence.as_str(),
            "observed" | "hypothesis" | "confirmed"
        ) {
            return Err(invalid("Invalid entity kind or confidence"));
        }
        let label = field(&input.label, 200, true)?;
        let notes = field(&input.notes, 8192, false)?;
        let provenance = field(&input.provenance, 2048, true)?;
        let id = ObservationId::new().to_string();
        let mut c = self.connection()?;
        let tx = c
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .map_err(db)?;
        workspace(&tx, w)?;
        if let Some(h) = input.host_id {
            host_exists(&tx, w, h)?;
        }
        validate_metadata_kind(
            input.metadata_kind.as_deref(),
            &input.kind,
            input.endpoint.as_deref(),
        )?;
        let anchor = match input.host_id {
            Some(h) => endpoint_anchor(&tx, w, h, input.endpoint.as_deref())?,
            None if input.endpoint.is_some() => return Err(invalid("Endpoint requires a machine")),
            None => None,
        };
        tx.execute("INSERT INTO graph_entities(workspace_id,id,host_id,kind,label,notes,provenance,confidence,service_observation_id,metadata_kind) VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)",params![w.to_string(),id,input.host_id.map(|h|h.to_string()),input.kind,label,notes,provenance,input.confidence,anchor,input.metadata_kind]).map_err(db)?;
        event(&tx, w, "entity_recorded", &id)?;
        tx.commit().map_err(db)?;
        Ok(id)
    }
    pub fn add_relation(&self, w: WorkspaceId, input: RelationInput) -> Result<()> {
        if input.source_id == input.target_id
            || !matches!(
                input.kind.as_str(),
                "associated_with"
                    | "member_of"
                    | "belongs_to"
                    | "observed_in"
                    | "depends_on"
                    | "references"
            )
        {
            return Err(invalid("Invalid relation"));
        }
        let source = input.source_id.parse::<ObservationId>()?.to_string();
        let target = input.target_id.parse::<ObservationId>()?.to_string();
        let provenance = field(&input.provenance, 2048, true)?;
        let mut c = self.connection()?;
        let tx = c
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .map_err(db)?;
        workspace(&tx, w)?;
        let count:i64=tx.query_row("SELECT count(*) FROM graph_entities WHERE workspace_id=?1 AND archived=0 AND id IN (?2,?3)",params![w.to_string(),source,target],|r|r.get(0)).map_err(db)?;
        if count != 2 {
            return Err(invalid(
                "Both distinct entities must belong to this workspace",
            ));
        }
        tx.execute("INSERT INTO graph_relations(workspace_id,source_id,target_id,kind,provenance) VALUES(?1,?2,?3,?4,?5)",params![w.to_string(),source,target,input.kind,provenance]).map_err(db)?;
        event(
            &tx,
            w,
            "relation_recorded",
            &tx.last_insert_rowid().to_string(),
        )?;
        tx.commit().map_err(db)
    }
    pub fn add_investigation(&self, w: WorkspaceId, input: InvestigationInput) -> Result<()> {
        let title = field(&input.title, 200, true)?;
        let notes = field(&input.notes, 8192, false)?;
        let mut c = self.connection()?;
        let tx = c
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .map_err(db)?;
        workspace(&tx, w)?;
        if let Some(h) = input.host_id {
            host_exists(&tx, w, h)?;
        }
        tx.execute(
            "INSERT INTO investigations(workspace_id,host_id,title,notes) VALUES(?1,?2,?3,?4)",
            params![
                w.to_string(),
                input.host_id.map(|h| h.to_string()),
                title,
                notes
            ],
        )
        .map_err(db)?;
        event(
            &tx,
            w,
            "investigation_created",
            &tx.last_insert_rowid().to_string(),
        )?;
        tx.commit().map_err(db)
    }
    /// Store a manually reviewed outcome only if no workspace event has occurred
    /// since the caller's coherent assessment snapshot. Creation and outcome are atomic.
    pub fn save_review_checked(
        &self,
        w: WorkspaceId,
        expected_event: i64,
        id: Option<i64>,
        input: InvestigationInput,
        status: &str,
        result: &str,
    ) -> Result<i64> {
        if !matches!(
            status,
            "planned" | "in_progress" | "completed" | "inconclusive" | "skipped"
        ) {
            return Err(invalid("Invalid investigation status"));
        }
        let title = field(&input.title, 200, true)?;
        let notes = field(&input.notes, 8192, true)?;
        let result = field(
            result,
            32768,
            matches!(status, "completed" | "inconclusive" | "skipped"),
        )?;
        let mut c = self.connection()?;
        let tx = c
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .map_err(db)?;
        workspace(&tx, w)?;
        let current: i64 = tx
            .query_row(
                "SELECT COALESCE(MAX(id),0) FROM events WHERE workspace_id=?1",
                [w.to_string()],
                |r| r.get(0),
            )
            .map_err(db)?;
        if current != expected_event {
            return Err(invalid(
                "Assessment changed during review; refresh before saving",
            ));
        }
        if let Some(h) = input.host_id {
            host_exists(&tx, w, h)?;
        }
        let host = input.host_id.map(|h| h.to_string());
        let saved = if let Some(id) = id {
            let count=tx.execute("UPDATE investigations SET status=?1,result=?2 WHERE workspace_id=?3 AND id=?4 AND host_id IS ?5",params![status,result,w.to_string(),id,host]).map_err(db)?;
            if count != 1 {
                return Err(invalid("Investigation not found in this context"));
            }
            id
        } else {
            tx.execute("INSERT INTO investigations(workspace_id,host_id,title,notes,status,result) VALUES(?1,?2,?3,?4,?5,?6)",params![w.to_string(),host,title,notes,status,result]).map_err(db)?;
            tx.last_insert_rowid()
        };
        event(
            &tx,
            w,
            if id.is_some() {
                "investigation_updated"
            } else {
                "investigation_created"
            },
            &saved.to_string(),
        )?;
        tx.commit().map_err(db)?;
        Ok(saved)
    }
    pub fn update_investigation(
        &self,
        w: WorkspaceId,
        id: i64,
        status: &str,
        result: &str,
    ) -> Result<()> {
        if !matches!(
            status,
            "planned" | "in_progress" | "completed" | "inconclusive" | "skipped"
        ) {
            return Err(invalid("Invalid investigation status"));
        }
        let result = field(
            result,
            32768,
            matches!(status, "completed" | "inconclusive" | "skipped"),
        )?;
        let mut c = self.connection()?;
        let tx = c
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .map_err(db)?;
        if tx
            .execute(
                "UPDATE investigations SET status=?1,result=?2 WHERE workspace_id=?3 AND id=?4",
                params![status, result, w.to_string(), id],
            )
            .map_err(db)?
            != 1
        {
            return Err(invalid("Investigation not found"));
        }
        event(&tx, w, "investigation_updated", &id.to_string())?;
        tx.commit().map_err(db)
    }
}
