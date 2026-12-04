//! Local reference library and immutable evidence attachments.
use super::{Result, Store, db, event, field, host_exists, invalid, parse_id, rows, workspace};
use arx_contracts::{
    EvidenceId, EvidenceInput, EvidenceRecord, HostId, KnowledgeEntry, KnowledgePack, LibraryHit,
    LibraryPage, PackInfo, WorkspaceId,
};
use rusqlite::{OptionalExtension, TransactionBehavior, params};
use serde_json::Value;
use sha2::{Digest, Sha256};
use std::{
    collections::{BTreeMap, BTreeSet},
    fmt::Write,
};

const MAX_PACK: usize = 64 * 1024 * 1024;
fn hash(data: &[u8]) -> String {
    format!("{:x}", Sha256::digest(data))
}
fn id_field(s: &str) -> Result<String> {
    let s = field(s, 160, true)?;
    if !s
        .bytes()
        .all(|b| b.is_ascii_alphanumeric() || matches!(b, b'-' | b'_' | b'.' | b':'))
    {
        return Err(invalid("Invalid catalog identifier"));
    }
    Ok(s)
}
fn str_at<'a>(v: &'a Value, k: &str) -> &'a str {
    v.get(k).and_then(Value::as_str).unwrap_or("")
}
fn stix_pack(raw: &str) -> Result<KnowledgePack> {
    let bundle: Value = serde_json::from_str(raw).map_err(|_| invalid("Invalid STIX JSON"))?;
    if str_at(&bundle, "type") != "bundle" {
        return Err(invalid("Expected STIX bundle"));
    }
    let objects = bundle
        .get("objects")
        .and_then(Value::as_array)
        .ok_or_else(|| invalid("Missing STIX objects"))?;
    let mut entries = Vec::new();
    let mut seen = BTreeSet::new();
    let mut revision = String::new();
    let mut latest: BTreeMap<&str, &Value> = BTreeMap::new();
    for item in objects {
        if str_at(item, "type") != "attack-pattern" {
            continue;
        }
        let key = str_at(item, "id");
        if key.is_empty() {
            return Err(invalid("ATT&CK technique missing STIX identifier"));
        }
        if let Some(old) = latest.get(key) {
            match str_at(item, "modified").cmp(str_at(old, "modified")) {
                std::cmp::Ordering::Less => continue,
                std::cmp::Ordering::Equal => {
                    if *old != item {
                        return Err(invalid("Conflicting STIX object revisions"));
                    }
                    continue;
                }
                std::cmp::Ordering::Greater => {}
            }
        }
        latest.insert(key, item);
    }
    for item in latest.into_values() {
        if str_at(item, "type") != "attack-pattern"
            || item.get("revoked").and_then(Value::as_bool) == Some(true)
            || item.get("x_mitre_deprecated").and_then(Value::as_bool) == Some(true)
        {
            continue;
        }
        if let Some(domains) = item.get("x_mitre_domains").and_then(Value::as_array) {
            if !domains
                .iter()
                .any(|d| d.as_str() == Some("enterprise-attack"))
            {
                continue;
            }
        }
        let refs = item.get("external_references").and_then(Value::as_array);
        let Some(reference) = refs.and_then(|rs| {
            rs.iter()
                .find(|r| str_at(r, "source_name") == "mitre-attack")
        }) else {
            continue;
        };
        let id = str_at(reference, "external_id");
        if id.is_empty() {
            continue;
        }
        if !seen.insert(id.to_owned()) {
            return Err(invalid("Duplicate active ATT&CK external identifier"));
        }
        let modified = str_at(item, "modified");
        if modified > revision.as_str() {
            revision = modified.to_owned();
        }
        let mut tags = Vec::new();
        if let Some(phases) = item.get("kill_chain_phases").and_then(Value::as_array) {
            for p in phases {
                let phase = str_at(p, "phase_name");
                if !phase.is_empty() {
                    tags.push(phase.to_owned());
                }
            }
        }
        if let Some(platforms) = item.get("x_mitre_platforms").and_then(Value::as_array) {
            tags.extend(
                platforms
                    .iter()
                    .filter_map(Value::as_str)
                    .map(str::to_owned),
            );
        }
        tags.sort();
        tags.dedup();
        entries.push(KnowledgeEntry {
            id: id.to_owned(),
            title: str_at(item, "name").to_owned(),
            body: str_at(item, "description").to_owned(),
            reference: str_at(reference, "url").to_owned(),
            category: if item.get("x_mitre_is_subtechnique").and_then(Value::as_bool) == Some(true)
            {
                "subtechnique".into()
            } else {
                "technique".into()
            },
            tags,
        });
    }
    if revision.is_empty() {
        revision = "unknown".into();
    }
    Ok(KnowledgePack {
        schema_version: 1,
        id: "mitre-attack-enterprise".into(),
        revision,
        title: "MITRE ATT&CK Enterprise (imported reference)".into(),
        entries,
    })
}

#[derive(serde::Deserialize)]
#[serde(deny_unknown_fields)]
struct AdvisoryBundle {
    schema_version: u32,
    advisories: Vec<AdvisoryRow>,
}
#[derive(serde::Deserialize)]
#[serde(deny_unknown_fields)]
struct AdvisoryRow {
    id: String,
    title: String,
    description: String,
    source: String,
    remediation: String,
    revision: String,
}
fn cve_id(s: &str) -> bool {
    let mut parts = s.split('-');
    if parts.next() != Some("CVE") {
        return false;
    }
    let Some(year) = parts.next() else {
        return false;
    };
    let Some(seq) = parts.next() else {
        return false;
    };
    parts.next().is_none()
        && year.len() == 4
        && year.bytes().all(|b| b.is_ascii_digit())
        && (4..=19).contains(&seq.len())
        && seq.bytes().all(|b| b.is_ascii_digit())
}
fn advisory_pack(raw: &str) -> Result<KnowledgePack> {
    let bundle: AdvisoryBundle =
        serde_json::from_str(raw).map_err(|_| invalid("Invalid advisory bundle"))?;
    if bundle.schema_version != 1 || bundle.advisories.is_empty() || bundle.advisories.len() > 20000
    {
        return Err(invalid("Unsupported, empty or oversized advisory bundle"));
    }
    let mut entries = Vec::with_capacity(bundle.advisories.len());
    let mut seen = BTreeSet::new();
    for a in bundle.advisories {
        if !cve_id(&a.id) || !seen.insert(a.id.clone()) {
            return Err(invalid("Invalid or duplicate CVE identifier"));
        }
        let title = field(&a.title, 256, true)?;
        let description = field(&a.description, 8192, true)?;
        let source = field(&a.source, 2048, true)?;
        let remediation = field(&a.remediation, 8192, true)?;
        let revision = field(&a.revision, 128, true)?;
        let body = format!(
            "# Imported advisory\n\n{}\n\n## Remediation reference\n\n{}\n\nSource revision: {}\n\nImported reference only. Confirm authoritative source, configuration and patch status independently; not an observed finding.",
            description, remediation, revision
        );
        entries.push(KnowledgeEntry {
            id: a.id,
            title,
            body,
            reference: source,
            category: "advisory".into(),
            tags: vec!["CVE".into()],
        });
    }
    entries.sort_by(|a, b| a.id.cmp(&b.id));
    Ok(KnowledgePack {
        schema_version: 1,
        id: "local-cve-advisories".into(),
        revision: hash(raw.as_bytes()),
        title: "Local CVE advisory references".into(),
        entries,
    })
}

impl Store {
    pub fn attach_evidence(&self, w: WorkspaceId, input: EvidenceInput) -> Result<EvidenceRecord> {
        if input.content.is_empty() || input.content.len() > 4 * 1024 * 1024 {
            return Err(invalid("Evidence must be between 1 byte and 4 MiB"));
        }
        let name = field(&input.name, 255, true)?;
        let note = field(&input.note, 8192, false)?;
        let id = EvidenceId::new();
        let digest = hash(&input.content);
        let mut c = self.connection()?;
        let tx = c
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .map_err(db)?;
        workspace(&tx, w)?;
        if let Some(h) = input.host_id {
            host_exists(&tx, w, h)?;
        }
        if let Some(i) = input.investigation_id {
            let linked: Option<Option<String>> = tx
                .query_row(
                    "SELECT host_id FROM investigations WHERE workspace_id=?1 AND id=?2",
                    params![w.to_string(), i],
                    |r| r.get(0),
                )
                .optional()
                .map_err(db)?;
            let Some(linked) = linked else {
                return Err(invalid("Investigation does not belong to this workspace"));
            };
            if let (Some(a), Some(b)) = (linked, input.host_id) {
                if a != b.to_string() {
                    return Err(invalid("Evidence host differs from investigation host"));
                }
            }
        }
        tx.execute("INSERT INTO evidence_files(workspace_id,id,host_id,investigation_id,name,note,sha256,content) VALUES(?1,?2,?3,?4,?5,?6,?7,?8)",params![w.to_string(),id.to_string(),input.host_id.map(|h|h.to_string()),input.investigation_id,name,note,digest,input.content]).map_err(db)?;
        let created_at = tx
            .query_row(
                "SELECT created_at FROM evidence_files WHERE workspace_id=?1 AND id=?2",
                params![w.to_string(), id.to_string()],
                |r| r.get(0),
            )
            .map_err(db)?;
        event(&tx, w, "evidence_attached", &id.to_string())?;
        tx.commit().map_err(db)?;
        Ok(EvidenceRecord {
            id,
            host_id: input.host_id,
            investigation_id: input.investigation_id,
            name,
            note,
            sha256: digest,
            size: input.content.len() as i64,
            created_at,
        })
    }
    pub fn evidence_list(&self, w: WorkspaceId) -> Result<Vec<EvidenceRecord>> {
        let c = self.connection()?;
        Self::evidence_list_in(&c, w)
    }
    pub(super) fn evidence_list_in(
        c: &rusqlite::Connection,
        w: WorkspaceId,
    ) -> Result<Vec<EvidenceRecord>> {
        workspace(c, w)?;
        rows(
            c,
            "SELECT id,host_id,investigation_id,name,note,sha256,length(content),created_at FROM evidence_files WHERE workspace_id=?1 ORDER BY created_at DESC,id",
            w,
            |r| {
                Ok(EvidenceRecord {
                    id: parse_id(r, 0)?,
                    host_id: if r.get::<_, Option<String>>(1)?.is_some() {
                        Some(parse_id::<HostId>(r, 1)?)
                    } else {
                        None
                    },
                    investigation_id: r.get(2)?,
                    name: r.get(3)?,
                    note: r.get(4)?,
                    sha256: r.get(5)?,
                    size: r.get(6)?,
                    created_at: r.get(7)?,
                })
            },
        )
    }
    pub fn evidence_content(&self, w: WorkspaceId, id: EvidenceId) -> Result<Vec<u8>> {
        let c = self.connection()?;
        let (data, digest): (Vec<u8>, String) = c
            .query_row(
                "SELECT content,sha256 FROM evidence_files WHERE workspace_id=?1 AND id=?2",
                params![w.to_string(), id.to_string()],
                |r| Ok((r.get(0)?, r.get(1)?)),
            )
            .optional()
            .map_err(db)?
            .ok_or_else(|| invalid("Evidence not found"))?;
        if hash(&data) != digest {
            return Err(invalid("Evidence checksum mismatch"));
        }
        Ok(data)
    }
    pub fn import_knowledge(&self, w: WorkspaceId, raw: &str, format: &str) -> Result<PackInfo> {
        if raw.len() > MAX_PACK {
            return Err(invalid("Catalog exceeds 64 MiB"));
        }
        let pack: KnowledgePack = match format {
            "stix" => stix_pack(raw)?,
            "advisory" => advisory_pack(raw)?,
            "arx" => {
                serde_json::from_str(raw).map_err(|_| invalid("Invalid ARX knowledge pack"))?
            }
            _ => {
                let (kind, shard) = format
                    .split_once(':')
                    .ok_or_else(|| invalid("Unknown catalog format"))?;
                super::nvd_reference::import_page(raw, kind, shard)?
            }
        };
        if pack.schema_version != 1 || pack.entries.is_empty() || pack.entries.len() > 20000 {
            return Err(invalid("Unsupported or empty catalog"));
        }
        let id = id_field(&pack.id)?;
        let revision = field(&pack.revision, 160, true)?;
        let title = field(&pack.title, 300, true)?;
        let digest = hash(raw.as_bytes());
        let count = pack.entries.len() as i64;
        let mut c = self.connection()?;
        let tx = c
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .map_err(db)?;
        workspace(&tx, w)?;
        tx.execute(
            "DELETE FROM knowledge_packs WHERE workspace_id=?1 AND pack_id=?2",
            params![w.to_string(), id],
        )
        .map_err(db)?;
        tx.execute("INSERT INTO knowledge_packs(workspace_id,pack_id,revision,title,sha256) VALUES(?1,?2,?3,?4,?5)",params![w.to_string(),id,revision,title,digest]).map_err(db)?;
        for entry in pack.entries {
            let eid = id_field(&entry.id)?;
            let etitle = field(&entry.title, 300, true)?;
            let body = field(&entry.body, 131072, false)?;
            let reference = field(&entry.reference, 2048, false)?;
            let category = field(&entry.category, 120, true)?;
            if entry.tags.len() > 128 {
                return Err(invalid("Too many entry tags"));
            }
            let tags = entry
                .tags
                .iter()
                .map(|t| field(t, 120, true))
                .collect::<Result<Vec<_>>>()?;
            let tags = serde_json::to_string(&tags).map_err(|_| invalid("Invalid tags"))?;
            tx.execute("INSERT INTO knowledge_entries(workspace_id,pack_id,entry_id,title,body,reference,category,tags) VALUES(?1,?2,?3,?4,?5,?6,?7,?8)",params![w.to_string(),id,eid,etitle,body,reference,category,tags]).map_err(db)?;
        }
        event(&tx, w, "knowledge_imported", &id)?;
        tx.commit().map_err(db)?;
        Ok(PackInfo {
            id,
            revision,
            title,
            sha256: digest,
            count,
        })
    }
    pub fn knowledge_packs(&self, w: WorkspaceId) -> Result<Vec<PackInfo>> {
        let c = self.connection()?;
        workspace(&c, w)?;
        rows(
            &c,
            "SELECT p.pack_id,p.revision,p.title,p.sha256,(SELECT count(*) FROM knowledge_entries e WHERE e.workspace_id=p.workspace_id AND e.pack_id=p.pack_id) FROM knowledge_packs p WHERE p.workspace_id=?1 ORDER BY p.pack_id",
            w,
            |r| {
                Ok(PackInfo {
                    id: r.get(0)?,
                    revision: r.get(1)?,
                    title: r.get(2)?,
                    sha256: r.get(3)?,
                    count: r.get(4)?,
                })
            },
        )
    }
    pub fn search_knowledge(
        &self,
        w: WorkspaceId,
        query: &str,
        offset: u32,
    ) -> Result<LibraryPage> {
        let query = field(query, 200, false)?;
        let c = self.connection()?;
        workspace(&c, w)?;
        let mut stmt=c.prepare("SELECT pack_id,entry_id,title,body,reference,category,tags FROM knowledge_entries WHERE workspace_id=?1 AND (?2='' OR instr(lower(title),lower(?2))>0 OR instr(lower(entry_id),lower(?2))>0 OR instr(lower(tags),lower(?2))>0 OR instr(lower(category),lower(?2))>0) ORDER BY pack_id,entry_id LIMIT 51 OFFSET ?3").map_err(db)?;
        let mut items = stmt
            .query_map(params![w.to_string(), query, offset], |r| {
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
            })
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
    pub fn evidence_markdown(&self, w: WorkspaceId) -> Result<String> {
        Ok(Self::evidence_markdown_from(&self.evidence_list(w)?))
    }
    pub(super) fn evidence_markdown_from(records: &[EvidenceRecord]) -> String {
        let mut out = String::from("\n## Evidence register\n\n");
        for e in records {
            let _ = writeln!(
                out,
                "- Evidence `{}` — SHA-256 `{}` — {} bytes — investigation: {:?}",
                e.id, e.sha256, e.size, e.investigation_id
            );
        }
        out
    }
}
