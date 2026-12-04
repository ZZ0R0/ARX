//! Explicitly reviewed, host-scoped structured observations. No collection or execution.
use super::{Result, Store, db, event, field, host_exists, invalid, workspace};
use arx_contracts::{HostId, ObservationId, WorkspaceId};
use rusqlite::{TransactionBehavior, params};
use serde::Serialize;
use std::collections::BTreeMap;

#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
struct FactRow {
    kind: String,
    label: String,
    confidence: String,
    notes: String,
}
#[derive(Clone, Serialize)]
struct CurrentFact {
    id: String,
    revision: i64,
    label: String,
    confidence: String,
    notes: String,
    provenance: String,
}
#[derive(Serialize)]
struct RowReview {
    line: usize,
    fact: FactRow,
    status: &'static str,
    existing_ids: Vec<String>,
    current: Vec<CurrentFact>,
}
fn parse(raw: &str) -> Result<Vec<(usize, FactRow)>> {
    if raw.len() > 256 * 1024 || raw.contains('\0') {
        return Err(invalid("Fact input exceeds 256 KiB or contains NUL"));
    }
    let mut result = Vec::new();
    for (i, line) in raw.lines().enumerate() {
        if line.trim().is_empty() {
            continue;
        }
        if result.len() >= 100 {
            return Err(invalid("At most 100 fact rows per import"));
        }
        let cols: Vec<_> = line.split('\t').collect();
        if cols.len() != 4 {
            return Err(invalid(&format!(
                "Line {}: expected kind, label, confidence and notes (4 TSV columns)",
                i + 1
            )));
        }
        let kind = cols[0].trim();
        let confidence = cols[2].trim();
        if !matches!(
            kind,
            "identity"
                | "group"
                | "domain"
                | "application"
                | "share"
                | "file"
                | "configuration"
                | "network"
                | "other"
        ) || !matches!(confidence, "observed" | "confirmed" | "hypothesis")
        {
            return Err(invalid(&format!(
                "Line {}: invalid descriptive fact kind or confidence",
                i + 1
            )));
        }
        result.push((
            i + 1,
            FactRow {
                kind: kind.into(),
                label: field(cols[1], 200, true)?,
                confidence: confidence.into(),
                notes: field(cols[3], 2048, false)?,
            },
        ));
    }
    if result.is_empty() {
        return Err(invalid("Enter at least one fact row"));
    }
    Ok(result)
}
impl Store {
    /// A preview has no side effects; commit checks the exact workspace event revision.
    /// Exact repetitions are skipped. Same-kind/label disagreements require human revision.
    pub fn review_fact_batch(
        &self,
        w: WorkspaceId,
        h: HostId,
        endpoint: Option<&str>,
        metadata_kind: Option<&str>,
        source: &str,
        raw: &str,
        expected_event: Option<i64>,
    ) -> Result<serde_json::Value> {
        self.review_fact_batch_inner(
            w,
            h,
            endpoint,
            metadata_kind,
            source,
            raw,
            expected_event,
            None,
        )
    }
    /// Replace exactly one explicitly selected typed observation after a fresh preview.
    /// Scope, identity and prior revision remain intact; no generic batch overwrite.
    pub fn revise_fact_batch(
        &self,
        w: WorkspaceId,
        h: HostId,
        endpoint: Option<&str>,
        metadata_kind: Option<&str>,
        source: &str,
        raw: &str,
        expected_event: i64,
        expected_id: &str,
        expected_revision: i64,
    ) -> Result<serde_json::Value> {
        if expected_revision < 0 || metadata_kind.is_none() || endpoint.is_none() {
            return Err(invalid("Explicit typed endpoint revision required"));
        }
        self.review_fact_batch_inner(
            w,
            h,
            endpoint,
            metadata_kind,
            source,
            raw,
            Some(expected_event),
            Some((expected_id, expected_revision)),
        )
    }
    fn review_fact_batch_inner(
        &self,
        w: WorkspaceId,
        h: HostId,
        endpoint: Option<&str>,
        metadata_kind: Option<&str>,
        source: &str,
        raw: &str,
        expected_event: Option<i64>,
        replacement: Option<(&str, i64)>,
    ) -> Result<serde_json::Value> {
        let source = field(source, 2048, true)?;
        let parsed = parse(raw)?;
        if metadata_kind.is_some() && (parsed.len() != 1 || parsed[0].1.notes.is_empty()) {
            return Err(invalid(
                "Typed metadata requires one descriptive fact with notes",
            ));
        }
        for (_, fact) in &parsed {
            super::graph::validate_metadata_kind(metadata_kind, &fact.kind, endpoint)?;
        }
        let mut c = self.connection()?;
        let tx = c
            .transaction_with_behavior(if expected_event.is_some() {
                TransactionBehavior::Immediate
            } else {
                TransactionBehavior::Deferred
            })
            .map_err(db)?;
        workspace(&tx, w)?;
        host_exists(&tx, w, h)?;
        let anchor = super::graph::endpoint_anchor(&tx, w, h, endpoint)?;
        let rev: i64 = tx
            .query_row(
                "SELECT COALESCE(MAX(id),0) FROM events WHERE workspace_id=?1",
                [w.to_string()],
                |r| r.get(0),
            )
            .map_err(db)?;
        if expected_event.is_some_and(|expected| expected != rev) {
            return Err(invalid(
                "Assessment changed since fact preview; preview again",
            ));
        }
        let mut existing: BTreeMap<(String, String), Vec<CurrentFact>> = BTreeMap::new();
        {
            let mut stmt=tx.prepare("SELECT e.id,e.kind,e.label,e.confidence,e.notes,e.provenance,e.revision FROM graph_entities e LEFT JOIN service_observations s ON s.id=e.service_observation_id WHERE e.workspace_id=?1 AND e.host_id=?2 AND e.archived=0 AND (CASE WHEN s.id IS NOT NULL THEN s.transport || ':' || s.port END) IS ?3 AND e.metadata_kind IS ?4 ORDER BY e.id").map_err(db)?;
            let mut rows = stmt
                .query(params![
                    w.to_string(),
                    h.to_string(),
                    endpoint,
                    metadata_kind
                ])
                .map_err(db)?;
            while let Some(r) = rows.next().map_err(db)? {
                let label: String = r.get(2).map_err(db)?;
                let key = (
                    r.get::<_, String>(1).map_err(db)?,
                    metadata_kind
                        .map(str::to_owned)
                        .unwrap_or_else(|| label.clone()),
                );
                existing.entry(key).or_default().push(CurrentFact {
                    id: r.get(0).map_err(db)?,
                    confidence: r.get(3).map_err(db)?,
                    notes: r.get(4).map_err(db)?,
                    provenance: r.get(5).map_err(db)?,
                    revision: r.get(6).map_err(db)?,
                    label,
                });
            }
        }
        let mut seen: BTreeMap<(String, String), FactRow> = BTreeMap::new();
        let mut reviews = Vec::new();
        for (line, fact) in parsed {
            let key = (
                fact.kind.clone(),
                metadata_kind
                    .map(str::to_owned)
                    .unwrap_or_else(|| fact.label.clone()),
            );
            let prior = seen.get(&key);
            let current = existing.get(&key);
            let status = if prior.is_some_and(|v| v != &fact) {
                "conflict"
            } else if let Some(items) = current {
                if items.iter().all(|item| {
                    item.confidence == fact.confidence
                        && item.notes == fact.notes
                        && item.provenance == source
                        && item.label == fact.label
                }) {
                    "duplicate"
                } else {
                    "conflict"
                }
            } else if prior.is_some() {
                "duplicate"
            } else {
                "new"
            };
            seen.entry(key).or_insert_with(|| fact.clone());
            let existing_ids = current
                .map(|items| items.iter().map(|x| x.id.clone()).collect())
                .unwrap_or_default();
            reviews.push(RowReview {
                line,
                fact,
                status,
                existing_ids,
                current: if metadata_kind.is_some() {
                    current.cloned().unwrap_or_default()
                } else {
                    Vec::new()
                },
            });
        }
        let conflicts = reviews.iter().filter(|r| r.status == "conflict").count();
        let new_count = reviews.iter().filter(|r| r.status == "new").count();
        let duplicates = reviews.len() - conflicts - new_count;
        let mut inserted = 0;
        let mut revised = 0;
        if let Some((id, revision)) = replacement {
            if reviews.len() != 1
                || conflicts != 1
                || new_count != 0
                || reviews[0].current.len() != 1
            {
                return Err(invalid(
                    "Revision requires one unambiguous conflicting typed observation",
                ));
            }
            let row = &reviews[0];
            let current = &row.current[0];
            if current.id != id || current.revision != revision {
                return Err(invalid("Selected observation changed; preview again"));
            }
            // Same transaction as event check and scoped lookup. Preserve exact prior revision.
            let n=tx.execute("INSERT INTO entity_revisions(workspace_id,entity_id,revision,label,notes,provenance,confidence,archived) SELECT workspace_id,id,revision,label,notes,provenance,confidence,archived FROM graph_entities WHERE workspace_id=?1 AND id=?2 AND revision=?3 AND archived=0",params![w.to_string(),id,revision]).map_err(db)?;
            if n != 1 {
                return Err(invalid("Observation revision changed"));
            }
            let f = &row.fact;
            let n=tx.execute("UPDATE graph_entities SET label=?1,notes=?2,provenance=?3,confidence=?4,revision=revision+1 WHERE workspace_id=?5 AND id=?6 AND revision=?7 AND archived=0",params![f.label,f.notes,source,f.confidence,w.to_string(),id,revision]).map_err(db)?;
            if n != 1 {
                return Err(invalid("Observation revision changed"));
            }
            event(&tx, w, "entity_revised", id)?;
            revised = 1;
        } else if expected_event.is_some() {
            if conflicts > 0 {
                return Err(invalid("Resolve conflicting facts before importing"));
            }
            for row in reviews.iter().filter(|r| r.status == "new") {
                let f = &row.fact;
                let id = ObservationId::new().to_string();
                tx.execute("INSERT INTO graph_entities(workspace_id,id,host_id,kind,label,notes,provenance,confidence,service_observation_id,metadata_kind) VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)",params![w.to_string(),id,h.to_string(),f.kind,f.label,f.notes,source,f.confidence,anchor,metadata_kind]).map_err(db)?;
                event(&tx, w, "entity_recorded", &id)?;
                inserted += 1;
            }
        }
        let output = serde_json::json!({"schema_version":1,"expected_event":rev,"rows":reviews,"new_count":new_count,"duplicates":duplicates,"conflicts":conflicts,"inserted":inserted,"revised":revised});
        tx.commit().map_err(db)?;
        Ok(output)
    }
}
