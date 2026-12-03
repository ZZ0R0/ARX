//! User-authored revisions and durable canvas layout. No inferred relationships.
use super::{Result, Store, db, event, field, invalid, workspace};
use arx_contracts::{
    EntityEdit, EntityRevision, GraphPosition, HostId, ObservationId, WorkspaceId,
};
use rusqlite::{TransactionBehavior, params};

impl Store {
    pub fn edit_entity(&self, w: WorkspaceId, id: &str, input: EntityEdit) -> Result<()> {
        let id = id.parse::<ObservationId>()?.to_string();
        let label = field(&input.label, 200, true)?;
        let notes = field(&input.notes, 8192, false)?;
        let provenance = field(&input.provenance, 2048, true)?;
        if input.expected_revision < 0
            || !matches!(
                input.confidence.as_str(),
                "observed" | "hypothesis" | "confirmed"
            )
        {
            return Err(invalid("Invalid revision or confidence"));
        }
        let mut c = self.connection()?;
        let tx = c
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .map_err(db)?;
        if tx
            .query_row(
                "SELECT EXISTS(SELECT 1 FROM access_sessions WHERE workspace_id=?1 AND id=?2)",
                params![w.to_string(), id],
                |r| r.get::<_, bool>(0),
            )
            .map_err(db)?
        {
            return Err(invalid("Managed sessions must be handled in Sessions"));
        }
        let n=tx.execute("INSERT INTO entity_revisions(workspace_id,entity_id,revision,label,notes,provenance,confidence,archived) SELECT workspace_id,id,revision,label,notes,provenance,confidence,archived FROM graph_entities WHERE workspace_id=?1 AND id=?2 AND revision=?3",params![w.to_string(),id,input.expected_revision]).map_err(db)?;
        if n != 1 {
            return Err(invalid(
                "Entity not found or revision changed; reload graph",
            ));
        }
        tx.execute("UPDATE graph_entities SET label=?1,notes=?2,provenance=?3,confidence=?4,archived=?5,revision=revision+1 WHERE workspace_id=?6 AND id=?7",params![label,notes,provenance,input.confidence,input.archived,w.to_string(),id]).map_err(db)?;
        event(&tx, w, "entity_revised", &id)?;
        tx.commit().map_err(db)
    }
    pub fn entity_history(&self, w: WorkspaceId, id: &str) -> Result<Vec<EntityRevision>> {
        let id = id.parse::<ObservationId>()?.to_string();
        let c = self.connection()?;
        workspace(&c, w)?;
        let mut q=c.prepare("SELECT revision,label,notes,provenance,confidence,archived,recorded_at FROM entity_revisions WHERE workspace_id=?1 AND entity_id=?2 ORDER BY revision DESC").map_err(db)?;
        let result = q
            .query_map(params![w.to_string(), id], |r| {
                Ok(EntityRevision {
                    revision: r.get(0)?,
                    label: r.get(1)?,
                    notes: r.get(2)?,
                    provenance: r.get(3)?,
                    confidence: r.get(4)?,
                    archived: r.get(5)?,
                    recorded_at: r.get(6)?,
                })
            })
            .map_err(db)?
            .collect::<rusqlite::Result<Vec<_>>>()
            .map_err(db)?;
        Ok(result)
    }
    pub fn save_graph_position(&self, w: WorkspaceId, p: GraphPosition) -> Result<()> {
        if !p.x.is_finite() || !p.y.is_finite() || p.x.abs() > 10000000.0 || p.y.abs() > 10000000.0
        {
            return Err(invalid("Invalid canvas position"));
        }
        let parts: Vec<&str> = p.node_id.split(':').collect();
        let mut c = self.connection()?;
        let tx = c
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .map_err(db)?;
        let valid = match parts.as_slice() {
            ["h", id] => {
                let id = id.parse::<HostId>()?.to_string();
                tx.query_row(
                    "SELECT EXISTS(SELECT 1 FROM hosts WHERE workspace_id=?1 AND id=?2)",
                    params![w.to_string(), id],
                    |r| r.get::<_, bool>(0),
                )
                .map_err(db)?
            }
            ["e", id] => {
                let id = id.parse::<ObservationId>()?.to_string();
                tx.query_row(
                    "SELECT EXISTS(SELECT 1 FROM graph_entities WHERE workspace_id=?1 AND id=?2)",
                    params![w.to_string(), id],
                    |r| r.get::<_, bool>(0),
                )
                .map_err(db)?
            }
            ["s", id, transport, port] => {
                let id = id.parse::<HostId>()?.to_string();
                let port = port
                    .parse::<u16>()
                    .map_err(|_| invalid("Invalid service node"))?;
                tx.query_row("SELECT EXISTS(SELECT 1 FROM current_services WHERE workspace_id=?1 AND host_id=?2 AND transport=?3 AND port=?4)",params![w.to_string(),id,transport,port],|r|r.get::<_,bool>(0)).map_err(db)?
            }
            _ => false,
        };
        if !valid {
            return Err(invalid("Canvas node not found in workspace"));
        }
        tx.execute("INSERT INTO graph_positions(workspace_id,node_id,x,y) VALUES(?1,?2,?3,?4) ON CONFLICT(workspace_id,node_id) DO UPDATE SET x=excluded.x,y=excluded.y",params![w.to_string(),p.node_id,p.x,p.y]).map_err(db)?;
        tx.commit().map_err(db)
    }
    pub fn reset_graph_layout(&self, w: WorkspaceId) -> Result<()> {
        let mut c = self.connection()?;
        let tx = c
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .map_err(db)?;
        workspace(&tx, w)?;
        tx.execute(
            "DELETE FROM graph_positions WHERE workspace_id=?1",
            [w.to_string()],
        )
        .map_err(db)?;
        tx.commit().map_err(db)
    }
}
