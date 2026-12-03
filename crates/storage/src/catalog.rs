//! Version-pinned reference reviews. No command execution.
use super::{Result, Store, db, event, field, host_exists, invalid, workspace};
use arx_contracts::{
    KnowledgeEntry, KnowledgeFilter, LibraryHit, LibraryPage, PackInfo, ReferencePlanInput,
    WorkspaceId,
};
use rusqlite::{OptionalExtension, TransactionBehavior, params};

const BUILTIN: &str = include_str!("../../../knowledge/packs/reference-catalog.json");

impl Store {
    pub fn install_reference_catalog(&self, w: WorkspaceId) -> Result<PackInfo> {
        self.import_knowledge(w, BUILTIN, "arx")
    }

    /// Counts are computed from the actual imported corpus, not an assumed ATT&CK version.
    pub fn knowledge_facets(&self, w: WorkspaceId, pack_id: &str) -> Result<serde_json::Value> {
        let pack = field(pack_id, 160, false)?;
        let c = self.connection()?;
        workspace(&c, w)?;
        let mut categories=c.prepare("SELECT category,count(*) FROM knowledge_entries WHERE workspace_id=?1 AND (?2='' OR pack_id=?2) GROUP BY category ORDER BY category").map_err(db)?;
        let mut tags=c.prepare("SELECT tag,count(*) FROM (SELECT DISTINCT e.pack_id,e.entry_id,j.value AS tag FROM knowledge_entries e,json_each(e.tags) j WHERE e.workspace_id=?1 AND (?2='' OR e.pack_id=?2)) GROUP BY tag ORDER BY count(*) DESC,tag LIMIT 256").map_err(db)?;
        let read = |r: &rusqlite::Row<'_>| -> rusqlite::Result<serde_json::Value> {
            Ok(serde_json::json!({"value":r.get::<_,String>(0)?,"count":r.get::<_,i64>(1)?}))
        };
        let categories = categories
            .query_map(params![w.to_string(), pack], read)
            .map_err(db)?
            .collect::<rusqlite::Result<Vec<_>>>()
            .map_err(db)?;
        let tags = tags
            .query_map(params![w.to_string(), pack], read)
            .map_err(db)?
            .collect::<rusqlite::Result<Vec<_>>>()
            .map_err(db)?;
        Ok(serde_json::json!({"schema_version":1,"categories":categories,"tags":tags}))
    }

    pub fn filter_knowledge(&self, w: WorkspaceId, f: KnowledgeFilter) -> Result<LibraryPage> {
        let query = field(&f.query, 200, false)?;
        let pack = field(&f.pack_id, 160, false)?;
        let category = field(&f.category, 120, false)?;
        let tag = field(&f.tag, 120, false)?;
        let c = self.connection()?;
        workspace(&c, w)?;
        let mut stmt = c.prepare("SELECT pack_id,entry_id,title,body,reference,category,tags FROM knowledge_entries e WHERE workspace_id=?1 AND (?2='' OR pack_id=?2) AND (?3='' OR lower(category)=lower(?3)) AND (?4='' OR EXISTS(SELECT 1 FROM json_each(e.tags) j WHERE lower(j.value)=lower(?4))) AND (?5='' OR instr(lower(title),lower(?5))>0 OR instr(lower(entry_id),lower(?5))>0 OR instr(lower(tags),lower(?5))>0 OR instr(lower(category),lower(?5))>0 OR instr(lower(body),lower(?5))>0) ORDER BY CASE WHEN ?5='' THEN 0 WHEN lower(entry_id)=lower(?5) THEN 0 WHEN lower(title)=lower(?5) THEN 1 WHEN instr(lower(title),lower(?5))>0 THEN 2 WHEN instr(lower(entry_id),lower(?5))>0 THEN 3 WHEN instr(lower(tags),lower(?5))>0 THEN 4 ELSE 5 END,pack_id,entry_id LIMIT 51 OFFSET ?6").map_err(db)?;
        let mut items = stmt
            .query_map(
                params![w.to_string(), pack, category, tag, query, f.offset],
                |r| {
                    let tags: String = r.get(6)?;
                    let tags =
                        serde_json::from_str(&tags).map_err(|_| rusqlite::Error::InvalidQuery)?;
                    Ok(LibraryHit {
                        pack_id: r.get(0)?,
                        entry: KnowledgeEntry {
                            id: r.get(1)?,
                            title: r.get(2)?,
                            body: r.get(3)?,
                            reference: r.get(4)?,
                            category: r.get(5)?,
                            tags,
                        },
                    })
                },
            )
            .map_err(db)?
            .collect::<rusqlite::Result<Vec<_>>>()
            .map_err(db)?;
        let has_more = items.len() > 50;
        items.truncate(50);
        Ok(LibraryPage {
            schema_version: 1,
            items,
            has_more,
        })
    }

    pub fn plan_reference(&self, w: WorkspaceId, input: ReferencePlanInput) -> Result<i64> {
        let pack = field(&input.pack_id, 160, true)?;
        let entry = field(&input.entry_id, 160, true)?;
        let expected = field(&input.expected_sha256, 64, true)?;
        let notes = field(&input.notes, 8192, false)?;
        let host = input.host_id.map(|h| h.to_string());
        let mut c = self.connection()?;
        let tx = c
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .map_err(db)?;
        workspace(&tx, w)?;
        if let Some(h) = input.host_id {
            host_exists(&tx, w, h)?;
        }
        let source: Option<(String,String,String,String,String)> = tx.query_row("SELECT p.revision,p.sha256,e.title,e.reference,e.body FROM knowledge_entries e JOIN knowledge_packs p ON p.workspace_id=e.workspace_id AND p.pack_id=e.pack_id WHERE e.workspace_id=?1 AND e.pack_id=?2 AND e.entry_id=?3",params![w.to_string(),pack,entry],|r|Ok((r.get(0)?,r.get(1)?,r.get(2)?,r.get(3)?,r.get(4)?))).optional().map_err(db)?;
        let (revision, digest, title, reference, body) =
            source.ok_or_else(|| invalid("Reference not found"))?;
        if digest != expected {
            return Err(invalid("Reference pack changed; reload the library"));
        }
        let existing: Option<i64> = tx.query_row("SELECT investigation_id FROM investigation_references WHERE workspace_id=?1 AND ifnull(host_id,'')=ifnull(?2,'') AND pack_id=?3 AND entry_id=?4 AND pack_sha256=?5",params![w.to_string(),host,pack,entry,digest],|r|r.get(0)).optional().map_err(db)?;
        if let Some(id) = existing {
            return Ok(id);
        }
        let mut short = String::from("Review: ");
        for ch in title.chars() {
            if short.len() + ch.len_utf8() > 200 {
                break;
            }
            short.push(ch);
        }
        tx.execute(
            "INSERT INTO investigations(workspace_id,host_id,title,notes) VALUES(?1,?2,?3,?4)",
            params![w.to_string(), host, short, notes],
        )
        .map_err(db)?;
        let id = tx.last_insert_rowid();
        tx.execute("INSERT INTO investigation_references(workspace_id,investigation_id,host_id,pack_id,entry_id,revision,pack_sha256,entry_title,reference,body) VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)",params![w.to_string(),id,host,pack,entry,revision,digest,title,reference,body]).map_err(db)?;
        event(&tx, w, "reference_review_planned", &id.to_string())?;
        tx.commit().map_err(db)?;
        Ok(id)
    }
}
