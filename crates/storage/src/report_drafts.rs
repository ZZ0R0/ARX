//! Revision-controlled report drafts. No review approval is stored.
use super::{Result, Store, db, field, invalid, workspace};
use arx_contracts::{ReportDraft, ReportDraftInput, WorkspaceId};
use rusqlite::{Connection, OptionalExtension, TransactionBehavior, params};

fn read(c: &Connection, w: WorkspaceId) -> Result<Option<ReportDraft>> {
    let row = c.query_row(
        "SELECT revision,title,source,body,excluded_json,updated_at FROM report_drafts WHERE workspace_id=?1",
        [w.to_string()],
        |r| Ok((r.get::<_, i64>(0)?, r.get::<_, String>(1)?, r.get::<_, String>(2)?, r.get::<_, String>(3)?, r.get::<_, String>(4)?, r.get::<_, String>(5)?)),
    ).optional().map_err(db)?;
    row.map(|(revision, title, source, body, excluded, updated_at)| {
        let excluded = serde_json::from_str::<Vec<u32>>(&excluded)
            .map_err(|_| invalid("Invalid stored report section selection"))?;
        Ok(ReportDraft {
            revision,
            title,
            source,
            body,
            excluded,
            updated_at,
        })
    })
    .transpose()
}

impl Store {
    pub fn report_draft(&self, w: WorkspaceId) -> Result<Option<ReportDraft>> {
        let c = self.connection()?;
        workspace(&c, w)?;
        read(&c, w)
    }

    pub fn save_report_draft(
        &self,
        w: WorkspaceId,
        input: ReportDraftInput,
    ) -> Result<ReportDraft> {
        let title = field(&input.title, 200, true)?;
        if input.expected_revision < 0 || input.expected_revision >= i64::MAX - 1 {
            return Err(invalid("Invalid report revision"));
        }
        for text in [&input.source, &input.body] {
            if text.len() > 8 * 1024 * 1024 || text.contains('\0') {
                return Err(invalid(
                    "Each report field must be at most 8 MiB and contain no NUL",
                ));
            }
        }
        let mut excluded = input.excluded;
        if excluded.len() > 4096 {
            return Err(invalid("Too many report sections"));
        }
        excluded.sort_unstable();
        excluded.dedup();
        let section_count = input
            .source
            .lines()
            .filter(|l| l.starts_with("## "))
            .count()
            + 1;
        if excluded.iter().any(|&i| i as usize >= section_count) {
            return Err(invalid("Invalid report section selection"));
        }
        let excluded = serde_json::to_string(&excluded)
            .map_err(|_| invalid("Invalid report section selection"))?;
        let mut c = self.connection()?;
        let tx = c
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .map_err(db)?;
        workspace(&tx, w)?;
        let revision: Option<i64> = tx
            .query_row(
                "SELECT revision FROM report_drafts WHERE workspace_id=?1",
                [w.to_string()],
                |r| r.get(0),
            )
            .optional()
            .map_err(db)?;
        if revision.unwrap_or(0) != input.expected_revision {
            return Err(invalid(
                "Draft changed in another window. Reload the saved draft before retrying.",
            ));
        }
        tx.execute("INSERT INTO report_drafts(workspace_id,revision,title,source,body,excluded_json) VALUES(?1,?2,?3,?4,?5,?6) ON CONFLICT(workspace_id) DO UPDATE SET revision=excluded.revision,title=excluded.title,source=excluded.source,body=excluded.body,excluded_json=excluded.excluded_json,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')",params![w.to_string(),input.expected_revision+1,title,input.source,input.body,excluded]).map_err(db)?;
        let saved = read(&tx, w)?.ok_or_else(|| invalid("Saved draft unavailable"))?;
        tx.commit().map_err(db)?;
        Ok(saved)
    }
}
