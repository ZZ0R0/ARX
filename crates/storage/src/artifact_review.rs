//! Workspace-scoped, bounded inspection of original inventory inputs.
use super::{Result, Store, db, invalid, workspace};
use arx_contracts::WorkspaceId;
use rusqlite::{OptionalExtension, params};
use serde_json::{Value, json};
use sha2::{Digest, Sha256};

impl Store {
    pub fn inventory_artifacts(&self, w: WorkspaceId, before: Option<i64>) -> Result<Value> {
        if before.is_some_and(|id| id <= 0) {
            return Err(invalid("Invalid artifact cursor"));
        }
        let c = self.connection()?;
        workspace(&c, w)?;
        let mut stmt = c.prepare("SELECT id,kind,created_at,length(CAST(content AS BLOB)) FROM artifacts WHERE workspace_id=?1 AND (?2 IS NULL OR id<?2) ORDER BY id DESC LIMIT 51").map_err(db)?;
        let mut entries = stmt.query_map(params![w.to_string(),before], |r| {
            let id:i64=r.get(0)?;
            Ok((id,json!({"id":id,"kind":r.get::<_,String>(1)?,"created_at":r.get::<_,String>(2)?,"bytes":r.get::<_,i64>(3)?})))
        }).map_err(db)?.collect::<rusqlite::Result<Vec<_>>>().map_err(db)?;
        let next = if entries.len() > 50 {
            entries.truncate(50);
            entries.last().map(|e| e.0)
        } else {
            None
        };
        Ok(
            json!({"entries":entries.into_iter().map(|e|e.1).collect::<Vec<_>>(),"next_before":next}),
        )
    }
    pub fn inventory_artifact(&self, w: WorkspaceId, id: i64) -> Result<Value> {
        if id <= 0 {
            return Err(invalid("Invalid artifact ID"));
        }
        let c = self.connection()?;
        workspace(&c, w)?;
        let row=c.query_row("SELECT kind,created_at,content FROM artifacts WHERE workspace_id=?1 AND id=?2 AND length(CAST(content AS BLOB))<=?3",params![w.to_string(),id,crate::nmap::MAX_XML as i64],|r|Ok((r.get::<_,String>(0)?,r.get::<_,String>(1)?,r.get::<_,String>(2)?))).optional().map_err(db)?.ok_or_else(||invalid("Artifact not found or exceeds the viewing limit"))?;
        let digest = format!("{:x}", Sha256::digest(row.2.as_bytes()));
        Ok(
            json!({"id":id,"kind":row.0,"created_at":row.1,"bytes":row.2.len(),"sha256":digest,"content":row.2}),
        )
    }
    /// Portable current inventory, not a backup or a complete evidence export.
    pub fn inventory_export(&self, w: WorkspaceId) -> Result<Value> {
        let s = self.snapshot(w)?;
        let mut groups = std::collections::BTreeMap::<String, Vec<Value>>::new();
        for endpoint in s.services {
            groups.entry(endpoint.host_id.to_string()).or_default().push(json!({"transport":endpoint.transport,"port":endpoint.port,"state":endpoint.state,"name":endpoint.name,"product":endpoint.product,"version":endpoint.version}));
        }
        let hosts=s.hosts.into_iter().map(|h|json!({"address":h.address,"services":groups.remove(&h.id.to_string()).unwrap_or_default()})).collect::<Vec<_>>();
        let doc = json!({"schema_version":1,"hosts":hosts});
        // Validate round-trip against the same adapter contract before returning.
        let raw = serde_json::to_string(&doc).map_err(|_| invalid("Cannot serialize inventory"))?;
        crate::inventory_formats::json(&raw)?;
        Ok(doc)
    }
}
