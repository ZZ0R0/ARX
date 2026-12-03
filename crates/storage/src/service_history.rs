//! Bounded, workspace-scoped view of the existing append-only inventory history.
use super::{Result, Store, db, host_exists, invalid};
use arx_contracts::{HostId, WorkspaceId};
use rusqlite::params;
use serde_json::{Value, json};

impl Store {
    pub fn service_history(
        &self,
        w: WorkspaceId,
        h: HostId,
        transport: &str,
        port: u16,
        before: Option<i64>,
    ) -> Result<Value> {
        if port == 0
            || !matches!(transport, "tcp" | "udp" | "sctp")
            || before.is_some_and(|id| id <= 0)
        {
            return Err(invalid("Invalid service endpoint or history cursor"));
        }
        let c = self.connection()?;
        host_exists(&c, w, h)?;
        let mut stmt = c.prepare(
            "SELECT s.id,s.name,s.product,s.version,s.state,s.source,s.created_at,s.artifact_id,a.kind,a.created_at
             FROM service_observations s LEFT JOIN artifacts a ON a.id=s.artifact_id AND a.workspace_id=s.workspace_id
             WHERE s.workspace_id=?1 AND s.host_id=?2 AND s.transport=?3 AND s.port=?4 AND (?5 IS NULL OR s.id < ?5)
             ORDER BY s.id DESC LIMIT 51"
        ).map_err(db)?;
        let mut rows = stmt.query_map(params![w.to_string(), h.to_string(), transport, port, before], |r| {
            let id: i64 = r.get(0)?;
            Ok((id, json!({"id": id, "name": r.get::<_,String>(1)?, "product": r.get::<_,String>(2)?,
                "version": r.get::<_,String>(3)?, "state": r.get::<_,String>(4)?, "source": r.get::<_,String>(5)?,
                "created_at": r.get::<_,String>(6)?, "artifact_id": r.get::<_,Option<i64>>(7)?,
                "artifact_kind": r.get::<_,Option<String>>(8)?, "artifact_created_at": r.get::<_,Option<String>>(9)?})))
        }).map_err(db)?.collect::<rusqlite::Result<Vec<_>>>().map_err(db)?;
        let next = if rows.len() > 50 {
            rows.truncate(50);
            rows.last().map(|r| r.0)
        } else {
            None
        };
        Ok(
            json!({"entries":rows.into_iter().map(|(_,value)|value).collect::<Vec<_>>(),"next_before":next}),
        )
    }
}
