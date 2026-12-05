//! Bounded, read-only assessment review registry. No execution or access inference.
use arx_contracts::{AppError, ErrorCode, GraphEntity, GraphSnapshot, Service, WorkspaceSnapshot};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::{
    collections::{BTreeMap, BTreeSet},
    fs,
    io::{Read, Write},
    path::Path,
};

static PACK_WRITES: std::sync::Mutex<()> = std::sync::Mutex::new(());
const MAX_PACK: usize = 1024 * 1024;
const MAX_RULES: usize = 128;
const MAX_MATCHES: usize = 4096;
const MAX_RULE_EVIDENCE: usize = 128;
fn invalid(s: impl Into<String>) -> AppError {
    AppError::new(ErrorCode::InvalidInput, s)
}
#[derive(Clone, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
struct Course {
    title: String,
    concept: String,
    method: Vec<String>,
    interpretation: Vec<String>,
    limits: String,
    source: String,
    htb: String,
}
#[derive(Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct RelationPredicate {
    kind: String,
    source_kind: String,
    target_kind: String,
}
#[derive(Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct Rule {
    id: String,
    revision: String,
    protocols: Vec<String>,
    condition: String,
    priority: u8,
    title: String,
    reason: String,
    expected: Vec<String>,
    course: Course,
    mitre: Vec<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    command: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    entity_kinds: Option<Vec<String>>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    all_present: Vec<String>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    any_missing: Vec<String>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    all_entity_kinds: Vec<String>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    any_missing_entity_kinds: Vec<String>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    endpoint_entity_kinds: Vec<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    endpoint_missing_entity_kinds: Option<Vec<String>>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    multiple_domain_labels: Option<bool>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    relation: Option<RelationPredicate>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    metadata_evidence: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    metadata_missing: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    metadata_incomplete: Option<String>,
}
#[derive(Clone, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
struct Entry {
    rule: Rule,
    course_markdown: String,
    #[serde(default)]
    cheatsheet_markdown: Option<String>,
}
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Pack {
    schema_version: u32,
    id: String,
    revision: String,
    entries: Vec<Entry>,
}
#[derive(Serialize)]
struct Registered {
    #[serde(flatten)]
    entry: Entry,
    origin: String,
    digest: String,
}
#[derive(Serialize)]
struct Match {
    host_id: String,
    endpoint: String,
    rule_id: String,
    entity_ids: Vec<String>,
    relation_ids: Vec<i64>,
    reasons: Vec<String>,
    template: Option<super::review_templates::Template>,
    priority: u8,
    priority_reason: String,
    data_gap: bool,
}
#[derive(Serialize)]
struct RelationReview {
    id: i64,
    source_host: String,
    target_host: String,
    facts: Vec<String>,
    basis: serde_json::Value,
}
#[derive(Serialize)]
pub struct ReviewProjection {
    schema_version: u32,
    directory: String,
    warnings: Vec<String>,
    rules: Vec<Registered>,
    matches: Vec<Match>,
    relations: Vec<RelationReview>,
}
#[derive(Serialize)]
pub struct ReviewCatalog {
    schema_version: u32,
    directory: String,
    warnings: Vec<String>,
    rules: Vec<Registered>,
    diagnostics: Vec<serde_json::Value>,
}
/// Load documentation without requiring a mission snapshot or running rules.
pub fn review_catalog(dir: &Path) -> Result<ReviewCatalog, AppError> {
    let (registry, warnings) = registry(dir)?;
    let diagnostics = super::review_templates::catalog()
        .ok_or_else(|| invalid("Invalid bundled diagnostic registry"))?
        .iter()
        .map(|d| {
            serde_json::to_value(d).map_err(|_| invalid("Cannot serialize diagnostic registry"))
        })
        .collect::<Result<Vec<_>, _>>()?;
    Ok(ReviewCatalog {
        schema_version: 1,
        directory: dir.display().to_string(),
        warnings,
        rules: registry.into_values().collect(),
        diagnostics,
    })
}
fn id(s: &str) -> bool {
    !s.is_empty()
        && s.len() <= 96
        && s.bytes()
            .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'-')
}
fn text(s: &str, max: usize) -> bool {
    !s.trim().is_empty() && s.len() <= max && !s.contains('\0')
}
fn strings(xs: &[String], max: usize) -> bool {
    xs.len() <= 64 && xs.iter().all(|s| text(s, max))
}
fn validate(e: &Entry, local: bool) -> Result<(), AppError> {
    let r = &e.rule;
    let c = &r.course;
    let kinds = [
        "identity",
        "group",
        "domain",
        "application",
        "share",
        "file",
        "configuration",
        "session",
        "privilege",
        "network",
        "other",
    ];
    let fields = ["protocol", "product", "version", "source"];
    let field_valid =
        |v: &Vec<String>| v.len() <= 4 && v.iter().all(|f| fields.contains(&f.as_str()));
    if !id(&r.id)
        || !text(&r.revision, 128)
        || !text(&r.title, 200)
        || !text(&r.reason, 4096)
        || r.priority > 100
        || !strings(&r.protocols, 128)
        || !strings(&r.expected, 2048)
        || r.expected.is_empty()
        || !strings(&r.mitre, 32)
        || !r.mitre.iter().all(|s| {
            let b = s.as_bytes();
            (b.len() == 5 || b.len() == 9)
                && b[0] == b'T'
                && b[1..5].iter().all(u8::is_ascii_digit)
                && (b.len() == 5 || b[5] == b'.' && b[6..].iter().all(u8::is_ascii_digit))
        })
        || !matches!(
            r.condition.as_str(),
            "open" | "missing-fingerprint" | "identity-observed" | "entity-observed"
        )
        || r.entity_kinds.as_ref().is_some_and(|v| {
            v.is_empty() || v.len() > 16 || !v.iter().all(|k| kinds.contains(&k.as_str()))
        })
        || r.condition == "entity-observed" && r.entity_kinds.is_none()
        || !field_valid(&r.all_present)
        || !field_valid(&r.any_missing)
    {
        return Err(invalid("Invalid review rule metadata"));
    }
    let kind_list = |v: &Vec<String>| {
        v.len() <= 16
            && v.iter().all(|k| kinds.contains(&k.as_str()))
            && v.iter().collect::<BTreeSet<_>>().len() == v.len()
    };
    if !kind_list(&r.all_entity_kinds)
        || !kind_list(&r.any_missing_entity_kinds)
        || r.multiple_domain_labels == Some(false)
        || r.relation.as_ref().is_some_and(|p| {
            !kinds.contains(&p.source_kind.as_str())
                || !kinds.contains(&p.target_kind.as_str())
                || !matches!(
                    p.kind.as_str(),
                    "associated_with"
                        | "member_of"
                        | "belongs_to"
                        | "observed_in"
                        | "depends_on"
                        | "references"
                )
        })
    {
        return Err(invalid("Invalid declarative review predicate"));
    }
    let local_endpoint_kinds = ["application", "configuration", "share"];
    if !kind_list(&r.endpoint_entity_kinds)
        || (!r.endpoint_entity_kinds.is_empty()
            && (r.condition != "open"
                || r.command.is_some()
                || (local
                    && (r.protocols.is_empty()
                        || !r
                            .endpoint_entity_kinds
                            .iter()
                            .all(|k| local_endpoint_kinds.contains(&k.as_str()))))))
    {
        return Err(invalid("Invalid endpoint entity predicate"));
    }
    if let Some(missing) = &r.endpoint_missing_entity_kinds {
        if missing.is_empty()
            || !kind_list(missing)
            || r.endpoint_entity_kinds.is_empty()
            || r.protocols.is_empty()
            || r.condition != "open"
            || r.command.is_some()
            || missing.iter().any(|k| r.endpoint_entity_kinds.contains(k))
            || (local
                && !missing
                    .iter()
                    .all(|k| local_endpoint_kinds.contains(&k.as_str())))
        {
            return Err(invalid(
                "Endpoint documentary gaps require disjoint present and missing kinds, explicit protocols and no command",
            ));
        }
    }
    if r.command
        .as_ref()
        .is_some_and(|s| !super::review_templates::known(s))
    {
        return Err(invalid("Unknown bundled diagnostic template"));
    }
    if [&r.metadata_evidence, &r.metadata_missing].iter().any(|v| {
        v.as_ref().is_some_and(|v| {
            !matches!(
                v.as_str(),
                "http" | "certificate" | "dns-soa" | "ssh-fingerprint"
            )
        })
    }) || (r.metadata_evidence.is_some() && r.metadata_missing.is_some())
    {
        return Err(invalid(
            "Invalid or conflicting metadata evidence predicate",
        ));
    }
    if let Some(kind) = r.metadata_incomplete.as_deref() {
        if (local && r.protocols.is_empty())
            || metadata_fields(kind).is_empty()
            || r.metadata_evidence.is_some()
            || r.metadata_missing.is_some()
            || r.command.is_some()
            || r.condition != "open"
        {
            return Err(invalid("Invalid metadata completeness predicate"));
        }
    }
    if local
        && ((!r.id.starts_with("local-") || r.id.len() <= 6)
            || r.entity_kinds.is_some()
            || !r.all_entity_kinds.is_empty()
            || !r.any_missing_entity_kinds.is_empty()
            || r.multiple_domain_labels.is_some()
            || r.relation.is_some()
            || !matches!(r.condition.as_str(), "open" | "missing-fingerprint"))
    {
        return Err(invalid(
            "Local packs support bounded documentary endpoint and service metadata reviews only",
        ));
    }
    if local
        && r.command.as_ref().is_some_and(|kind| {
            !super::review_templates::local_binding(
                kind,
                &r.protocols.iter().map(|p| canonical(p)).collect::<Vec<_>>(),
                r.metadata_missing.as_deref(),
            )
        })
    {
        return Err(invalid(
            "Local diagnostic must be approved for every listed protocol and its matching missing metadata adapter",
        ));
    }
    if ![&c.title, &c.concept, &c.limits, &c.source, &c.htb]
        .iter()
        .all(|s| text(s, 8192))
        || !strings(&c.method, 2048)
        || c.method.is_empty()
        || !strings(&c.interpretation, 2048)
        || c.interpretation.is_empty()
        || !text(&e.course_markdown, 65536)
        || e.cheatsheet_markdown
            .as_ref()
            .is_some_and(|s| !text(s, 32768))
    {
        return Err(invalid("Invalid review documentation"));
    }
    Ok(())
}
fn register(e: Entry, origin: String) -> Result<Registered, AppError> {
    let bytes = serde_json::to_vec(&e).map_err(|_| invalid("Cannot serialize review entry"))?;
    let digest = format!("{:x}", Sha256::digest(bytes));
    Ok(Registered {
        entry: e,
        origin,
        digest,
    })
}
fn builtin() -> Result<BTreeMap<String, Registered>, AppError> {
    if super::review_templates::catalog().is_none() {
        return Err(invalid("Invalid bundled diagnostic registry"));
    }
    let mut out = BTreeMap::new();
    let embedded: &[(&str, &str, Option<&str>)] =
        include!(concat!(env!("OUT_DIR"), "/review_registry_index.rs"));
    for &(raw, course, cheat) in embedded {
        let rule: Rule = serde_json::from_str(raw).map_err(|_| invalid("Invalid bundled rule"))?;
        let e = Entry {
            rule,
            course_markdown: course.to_owned(),
            cheatsheet_markdown: cheat.map(str::to_owned),
        };
        validate(&e, false)?;
        let key = e.rule.id.clone();
        if out.insert(key, register(e, "bundled".into())?).is_some() {
            return Err(invalid("Duplicate bundled rule"));
        }
    }
    if out.is_empty() || out.len() > MAX_RULES {
        return Err(invalid("Invalid bundled registry size"));
    }
    Ok(out)
}
fn read_pack_bytes(path: &Path) -> Result<Vec<u8>, AppError> {
    let meta = fs::symlink_metadata(path).map_err(|_| invalid("Cannot inspect pack"))?;
    if !meta.is_file() || meta.len() > MAX_PACK as u64 {
        return Err(invalid("Pack is not a bounded regular file"));
    }
    let file = fs::File::open(path).map_err(|_| invalid("Cannot open pack"))?;
    let mut raw = Vec::new();
    file.take((MAX_PACK + 1) as u64)
        .read_to_end(&mut raw)
        .map_err(|_| invalid("Cannot read pack"))?;
    if raw.len() > MAX_PACK {
        return Err(invalid("Pack exceeds size limit"));
    }
    Ok(raw)
}
fn load_pack(path: &Path) -> Result<Pack, AppError> {
    parse_pack(&read_pack_bytes(path)?)
}
fn parse_pack(raw: &[u8]) -> Result<Pack, AppError> {
    if raw.len() > MAX_PACK {
        return Err(invalid("Pack exceeds size limit"));
    }
    let p: Pack =
        serde_json::from_slice(raw).map_err(|_| invalid("Invalid pack JSON or schema"))?;
    if p.schema_version != 1
        || !id(&p.id)
        || !text(&p.revision, 128)
        || p.entries.is_empty()
        || p.entries.len() > 32
    {
        return Err(invalid("Invalid pack manifest"));
    }
    let mut ids = BTreeSet::new();
    for e in &p.entries {
        validate(e, true)?;
        if !ids.insert(e.rule.id.clone()) {
            return Err(invalid("Duplicate rule in pack"));
        }
    }
    Ok(p)
}
fn registry(dir: &Path) -> Result<(BTreeMap<String, Registered>, Vec<String>), AppError> {
    let mut out = builtin()?;
    let mut warnings = Vec::new();
    match fs::symlink_metadata(dir) {
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Ok((out, warnings)),
        Ok(m) if m.is_dir() && !m.file_type().is_symlink() => {}
        _ => {
            return Err(invalid(
                "Local review pack directory must be a regular directory",
            ));
        }
    }
    let mut paths = Vec::new();
    for item in fs::read_dir(dir).map_err(|_| invalid("Cannot read review pack directory"))? {
        let p = item
            .map_err(|_| invalid("Cannot enumerate review packs"))?
            .path();
        if p.extension().and_then(|s| s.to_str()) == Some("json") {
            paths.push(p);
            if paths.len() > 32 {
                return Err(invalid("At most 32 local pack files are supported"));
            }
        }
    }
    paths.sort();
    let mut pack_ids = BTreeSet::new();
    for path in paths {
        let name = path.file_name().unwrap_or_default().to_string_lossy();
        let result = (|| -> Result<(), AppError> {
            let pack = load_pack(&path)?;
            if pack_ids.contains(&pack.id)
                || out.len() + pack.entries.len() > MAX_RULES
                || pack.entries.iter().any(|e| out.contains_key(&e.rule.id))
            {
                return Err(invalid(
                    "Duplicate pack/rule ID or registry capacity exceeded",
                ));
            }
            let origin = format!("{} @ {}", pack.id, pack.revision);
            let mut additions = Vec::new();
            for e in pack.entries {
                additions.push((e.rule.id.clone(), register(e, origin.clone())?));
            }
            pack_ids.insert(pack.id);
            out.extend(additions);
            Ok(())
        })();
        if let Err(e) = result {
            warnings.push(format!("{}: {}", name, e.message));
        }
    }
    Ok((out, warnings))
}
/// Inspect a data-only pack without installing it. A digest binds confirmation to its exact bytes.
pub fn preview_review_pack(dir: &Path, raw: &str) -> Result<serde_json::Value, AppError> {
    let pack = parse_pack(raw.as_bytes())?;
    let (registry, warnings) = registry(dir)?;
    if fs::symlink_metadata(dir.join(format!("{}.disabled", pack.id))).is_ok() {
        return Err(invalid(
            "A disabled pack with this ID already exists; enable it from the library",
        ));
    }
    let prefix = format!("{} @ ", pack.id);
    if registry.len() + pack.entries.len() > MAX_RULES
        || registry
            .values()
            .any(|r| r.origin.starts_with(prefix.as_str()))
        || pack
            .entries
            .iter()
            .any(|e| registry.contains_key(&e.rule.id))
    {
        return Err(invalid(
            "Pack ID or rule already registered, or registry capacity exceeded",
        ));
    }
    let entries:Vec<_>=pack.entries.iter().map(|e|serde_json::json!({"id":e.rule.id,"title":e.rule.title,"protocols":e.rule.protocols,"condition":e.rule.condition,"priority":e.rule.priority,"reason":e.rule.reason,"expected":e.rule.expected,"all_present":e.rule.all_present,"any_missing":e.rule.any_missing,"metadata_evidence":e.rule.metadata_evidence,"metadata_missing":e.rule.metadata_missing,"metadata_incomplete":e.rule.metadata_incomplete,"endpoint_entity_kinds":e.rule.endpoint_entity_kinds,"endpoint_missing_entity_kinds":e.rule.endpoint_missing_entity_kinds,"command":e.rule.command,"mitre":e.rule.mitre,"course_title":e.rule.course.title,"course_markdown":e.course_markdown,"cheatsheet_markdown":e.cheatsheet_markdown})).collect();
    Ok(
        serde_json::json!({"id":pack.id,"revision":pack.revision,"digest":format!("{:x}",Sha256::digest(raw.as_bytes())),"entries":entries,"warnings":warnings}),
    )
}
/// A checked installation repeats validation and conflict detection at publication time.
pub fn install_review_pack_checked(
    dir: &Path,
    raw: &str,
    digest: &str,
) -> Result<String, AppError> {
    if raw.len() > MAX_PACK || digest != format!("{:x}", Sha256::digest(raw.as_bytes())) {
        return Err(invalid(
            "Pack content changed or exceeds the size limit; preview again",
        ));
    }
    install_review_pack(dir, raw)
}
/// Install an explicitly selected local documentation pack. No replacement or execution.
pub fn install_review_pack(dir: &Path, raw: &str) -> Result<String, AppError> {
    let _guard = PACK_WRITES
        .lock()
        .map_err(|_| invalid("Pack writer unavailable"))?;
    let pack = parse_pack(raw.as_bytes())?;
    if !dir.exists() {
        let mut builder = fs::DirBuilder::new();
        #[cfg(unix)]
        {
            use std::os::unix::fs::DirBuilderExt;
            builder.mode(0o700);
        }
        match builder.create(dir) {
            Ok(()) => {}
            Err(e) if e.kind() == std::io::ErrorKind::AlreadyExists => {}
            Err(_) => return Err(invalid("Cannot create local review pack directory")),
        }
    }
    let (registry, _) = registry(dir)?;
    let prefix = format!("{} @ ", pack.id);
    if registry.len() + pack.entries.len() > MAX_RULES
        || registry
            .values()
            .any(|r| r.origin.starts_with(prefix.as_str()))
        || pack
            .entries
            .iter()
            .any(|e| registry.contains_key(&e.rule.id))
    {
        return Err(invalid(
            "Pack ID or rule already registered, or registry capacity exceeded",
        ));
    }
    let count = fs::read_dir(dir)
        .map_err(|_| invalid("Cannot enumerate review packs"))?
        .filter_map(|e| e.ok())
        .filter(|e| e.path().extension().and_then(|s| s.to_str()) == Some("json"))
        .count();
    if count >= 32 || pack_directory(dir)?.len() >= 64 {
        return Err(invalid("Local pack file limit reached"));
    }
    if fs::symlink_metadata(dir.join(format!("{}.disabled", pack.id))).is_ok() {
        return Err(invalid(
            "A disabled pack with this ID already exists; enable it from the library",
        ));
    }
    let destination = dir.join(format!("{}.json", pack.id));
    let temporary = dir.join(format!(".{}.tmp", arx_contracts::ObservationId::new()));
    let result = (|| -> Result<(), AppError> {
        let mut options = fs::OpenOptions::new();
        options.write(true).create_new(true);
        #[cfg(unix)]
        {
            use std::os::unix::fs::OpenOptionsExt;
            options.mode(0o600);
        }
        let mut file = options
            .open(&temporary)
            .map_err(|_| invalid("Cannot create temporary pack"))?;
        file.write_all(raw.as_bytes())
            .and_then(|_| file.sync_all())
            .map_err(|_| invalid("Cannot write pack"))?;
        drop(file);
        fs::hard_link(&temporary, &destination)
            .map_err(|_| invalid("Cannot publish pack; destination may already exist"))?;
        Ok(())
    })();
    let _ = fs::remove_file(&temporary);
    result?;
    Ok(format!("{} @ {}", pack.id, pack.revision))
}
/// Inspect local pack files without changing the active registry. Invalid files remain visible.
#[derive(Serialize)]
struct PackFile {
    filename: String,
    id: Option<String>,
    revision: Option<String>,
    digest: Option<String>,
    rule_count: usize,
    enabled: bool,
    manageable: bool,
    issue: Option<String>,
}
fn pack_directory(dir: &Path) -> Result<Vec<std::path::PathBuf>, AppError> {
    match fs::symlink_metadata(dir) {
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Ok(Vec::new()),
        Ok(m) if m.is_dir() && !m.file_type().is_symlink() => {}
        _ => {
            return Err(invalid(
                "Local review pack directory must be a regular directory",
            ));
        }
    }
    let mut files = Vec::new();
    for item in fs::read_dir(dir).map_err(|_| invalid("Cannot read review pack directory"))? {
        let path = item
            .map_err(|_| invalid("Cannot enumerate review packs"))?
            .path();
        if matches!(
            path.extension().and_then(|s| s.to_str()),
            Some("json" | "disabled")
        ) {
            files.push(path);
            if files.len() > 64 {
                return Err(invalid(
                    "Too many local pack files; inspect the configuration directory",
                ));
            }
        }
    }
    files.sort();
    Ok(files)
}
pub fn review_pack_files(dir: &Path) -> Result<serde_json::Value, AppError> {
    let mut files = Vec::new();
    for path in pack_directory(dir)? {
        let filename = path
            .file_name()
            .unwrap_or_default()
            .to_string_lossy()
            .into_owned();
        let enabled = path.extension().and_then(|s| s.to_str()) == Some("json");
        let parsed = read_pack_bytes(&path).and_then(|raw| {
            let pack = parse_pack(&raw)?;
            Ok((pack, format!("{:x}", Sha256::digest(&raw))))
        });
        match parsed {
            Ok((pack, digest)) => {
                let expected = format!("{}.{}", pack.id, if enabled { "json" } else { "disabled" });
                let manageable = filename == expected;
                files.push(PackFile {
                    filename,
                    id: Some(pack.id),
                    revision: Some(pack.revision),
                    digest: Some(digest),
                    rule_count: pack.entries.len(),
                    enabled,
                    manageable,
                    issue: if manageable {
                        None
                    } else {
                        Some("Noncanonical filename; manage this file manually".into())
                    },
                });
            }
            Err(e) => files.push(PackFile {
                filename,
                id: None,
                revision: None,
                digest: None,
                rule_count: 0,
                enabled,
                manageable: false,
                issue: Some(e.message),
            }),
        }
    }
    let warnings = match registry(dir) {
        Ok((_, w)) => w,
        Err(e) => vec![e.message],
    };
    Ok(serde_json::json!({"schema_version":1,"files":files,"warnings":warnings}))
}
/// Reversible enable/disable, with exact content confirmation and conflict revalidation.
pub fn set_review_pack_enabled(
    dir: &Path,
    pack_id: &str,
    digest: &str,
    enabled: bool,
) -> Result<(), AppError> {
    let _guard = PACK_WRITES
        .lock()
        .map_err(|_| invalid("Pack writer unavailable"))?;
    if !id(pack_id) {
        return Err(invalid("Invalid pack ID"));
    }
    let files = pack_directory(dir)?;
    let source = dir.join(format!(
        "{}.{}",
        pack_id,
        if enabled { "disabled" } else { "json" }
    ));
    let target = dir.join(format!(
        "{}.{}",
        pack_id,
        if enabled { "json" } else { "disabled" }
    ));
    if !files.contains(&source) {
        return Err(invalid("Pack state changed; refresh the list"));
    }
    match fs::symlink_metadata(&target) {
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => {}
        _ => return Err(invalid("Destination already exists or cannot be inspected")),
    }
    let raw = read_pack_bytes(&source)?;
    let pack = parse_pack(&raw)?;
    if pack.id != pack_id || digest != format!("{:x}", Sha256::digest(&raw)) {
        return Err(invalid("Pack content changed; refresh the list"));
    }
    if enabled {
        let (current, _) = registry(dir)?;
        let prefix = format!("{} @ ", pack.id);
        if files
            .iter()
            .filter(|p| p.extension().and_then(|s| s.to_str()) == Some("json"))
            .count()
            >= 32
            || current.len() + pack.entries.len() > MAX_RULES
            || current
                .values()
                .any(|r| r.origin.starts_with(prefix.as_str()))
            || pack
                .entries
                .iter()
                .any(|e| current.contains_key(&e.rule.id))
        {
            return Err(invalid(
                "Pack or rule conflicts with active registry, or capacity exceeded",
            ));
        }
    }
    fs::rename(&source, &target).map_err(|_| invalid("Cannot change pack state"))?;
    Ok(())
}
fn canonical(s: &str) -> String {
    let s = s.trim().to_ascii_lowercase();
    match s.as_str() {
        "microsoft-ds" => "smb",
        "ms-wbt-server" => "rdp",
        "ms-sql-s" => "mssql",
        "oracle-tns" => "oracle",
        "wsman" => "winrm",
        "domain" => "dns",
        "http-alt" | "http-proxy" => "http",
        "https-alt" | "ssl/http" => "https",
        "pop3-ssl" => "pop3s",
        "imap-ssl" => "imaps",
        "ssl/ldap" => "ldaps",
        "ssl/smtp" => "smtps",
        "smtp-submission" => "submission",
        _ => s.as_str(),
    }
    .to_owned()
}
fn observed(e: &GraphEntity) -> bool {
    !e.archived && matches!(e.data.confidence.as_str(), "observed" | "confirmed")
}
fn field_value<'a>(s: &'a Service, f: &str) -> &'a str {
    match f {
        "protocol" => &s.name,
        "product" => &s.product,
        "version" => &s.version,
        "source" => &s.source,
        _ => "",
    }
}
fn known(s: &str) -> bool {
    !s.trim().is_empty() && !s.trim().eq_ignore_ascii_case("unknown")
}
// These are direct recorded relationships, never inferred connectivity or access.
struct LocalRelation<'a> {
    id: i64,
    kind: &'a str,
    source: &'a GraphEntity,
    target: &'a GraphEntity,
}
struct HostFacts<'a> {
    entities: Vec<&'a GraphEntity>,
    kinds: BTreeSet<&'a str>,
    domains: BTreeSet<String>,
    relations: Vec<LocalRelation<'a>>,
    metadata: BTreeMap<&'a str, BTreeMap<&'a str, Vec<&'a GraphEntity>>>,
}
impl<'a> HostFacts<'a> {
    fn new() -> Self {
        Self {
            entities: Vec::new(),
            kinds: BTreeSet::new(),
            domains: BTreeSet::new(),
            relations: Vec::new(),
            metadata: BTreeMap::new(),
        }
    }
    fn add(&mut self, e: &'a GraphEntity) {
        self.kinds.insert(e.data.kind.as_str());
        if e.data.kind == "domain" {
            self.domains.insert(
                e.data
                    .label
                    .trim()
                    .trim_end_matches('.')
                    .to_ascii_lowercase(),
            );
        }
        if e.data.kind == "other" {
            if let (Some(endpoint), Some(kind)) =
                (e.data.endpoint.as_deref(), e.data.metadata_kind.as_deref())
            {
                self.metadata
                    .entry(endpoint)
                    .or_default()
                    .entry(kind)
                    .or_default()
                    .push(e);
            }
        }
        self.entities.push(e);
    }
    fn metadata_for(&self, endpoint: &str, kind: &str) -> &[&'a GraphEntity] {
        self.metadata
            .get(endpoint)
            .and_then(|kinds| kinds.get(kind))
            .map(Vec::as_slice)
            .unwrap_or(&[])
    }
}
// A service sees unbound host facts plus facts explicitly recorded on that endpoint.
// A different endpoint is never silently treated as a host-wide observation.
struct ScopedFacts<'a, 'b> {
    host: &'b HostFacts<'a>,
    endpoint: &'b HostFacts<'a>,
}
impl<'a, 'b> ScopedFacts<'a, 'b> {
    fn has_kind(&self, k: &str) -> bool {
        self.host.kinds.contains(k) || self.endpoint.kinds.contains(k)
    }
    fn entities(&self) -> impl Iterator<Item = &'a GraphEntity> + '_ {
        self.host
            .entities
            .iter()
            .chain(self.endpoint.entities.iter())
            .copied()
    }
    fn relations(&self) -> impl Iterator<Item = &LocalRelation<'a>> + '_ {
        self.host
            .relations
            .iter()
            .chain(self.endpoint.relations.iter())
    }
    fn multiple_domains(&self) -> bool {
        let mut labels = self.host.domains.iter().chain(self.endpoint.domains.iter());
        let Some(first) = labels.next() else {
            return false;
        };
        labels.any(|label| label != first)
    }
}
// Documentary shape only: editable note text is not an authenticated measurement.
// Search whole summary clauses, never combine fields across different records.
fn metadata_fields(kind: &str) -> &'static [(&'static str, &'static str)] {
    match kind {
        "http" => &[
            ("HTTP response observed: ", "status line"),
            ("HTTP Strict-Transport-Security: ", "HSTS observation"),
            ("HTTP Content-Security-Policy: ", "CSP observation"),
            (
                "HTTP X-Content-Type-Options: ",
                "content type policy observation",
            ),
            ("HTTP Referrer-Policy: ", "referrer policy observation"),
            ("HTTP Cache-Control: ", "cache policy observation"),
        ],
        "certificate" => &[
            ("Certificate notBefore reported: ", "notBefore"),
            ("Certificate notAfter reported: ", "notAfter"),
            (
                "Certificate SHA-256 fingerprint reported: ",
                "SHA-256 fingerprint",
            ),
        ],
        "dns-soa" => &[
            ("DNS response status reported: ", "response status"),
            ("DNS authoritative answer bit reported: ", "AA flag"),
            ("SOA record TTL reported: ", "TTL"),
            ("SOA serial reported: ", "serial"),
            ("SOA timers reported: ", "timers"),
        ],
        "ssh-fingerprint" => &[
            ("SSH public key algorithm reported: ", "algorithm"),
            ("SSH public key length reported: ", "reported length"),
            (
                "SSH public key SHA-256 fingerprint reported: ",
                "SHA-256 fingerprint",
            ),
        ],
        _ => &[],
    }
}
// Validate the exact documentary vocabulary emitted by the existing adapters.
// This does not authenticate a capture or infer security posture.
fn decimal(value: &str, max: u32) -> bool {
    !value.is_empty()
        && value.len() <= 10
        && value.bytes().all(|b| b.is_ascii_digit())
        && value.parse::<u32>().is_ok_and(|n| n <= max)
}
fn utc_summary(value: &str) -> bool {
    let b = value.as_bytes();
    if !(b.len() == 20 || b.len() == 24)
        || !value.is_ascii()
        || b[4] != b'-'
        || b[7] != b'-'
        || b[10] != b'T'
        || b[13] != b':'
        || b[16] != b':'
        || b[b.len() - 1] != b'Z'
    {
        return false;
    }
    if b.len() == 24 && (b[19] != b'.' || !b[20..23].iter().all(u8::is_ascii_digit)) {
        return false;
    }
    let part = |a: usize, z: usize| -> Option<u32> {
        let v = &value[a..z];
        if !v.bytes().all(|c| c.is_ascii_digit()) {
            return None;
        }
        v.parse().ok()
    };
    let (Some(y), Some(m), Some(d), Some(h), Some(mi), Some(se)) = (
        part(0, 4),
        part(5, 7),
        part(8, 10),
        part(11, 13),
        part(14, 16),
        part(17, 19),
    ) else {
        return false;
    };
    let leap = y % 4 == 0 && (y % 100 != 0 || y % 400 == 0);
    let days = match m {
        1 | 3 | 5 | 7 | 8 | 10 | 12 => 31,
        4 | 6 | 9 | 11 => 30,
        2 if leap => 29,
        2 => 28,
        _ => 0,
    };
    y >= 1000 && d >= 1 && d <= days && h < 24 && mi < 60 && se < 60
}
fn summary_value_valid(prefix: &str, v: &str) -> bool {
    match prefix {
        "HTTP response observed: " => {
            let mut p = v.split(' ');
            let (Some(version), Some("status"), Some(code), None) =
                (p.next(), p.next(), p.next(), p.next())
            else {
                return false;
            };
            matches!(
                version,
                "HTTP/1.0" | "HTTP/1.1" | "HTTP/2" | "HTTP/2.0" | "HTTP/3" | "HTTP/3.0"
            ) && code.len() == 3
                && decimal(code, 599)
                && code.as_bytes()[0] >= b'1'
        }
        "Certificate notBefore reported: " | "Certificate notAfter reported: " => utc_summary(v),
        "Certificate SHA-256 fingerprint reported: " => {
            v.split(':').count() == 32
                && v.split(':')
                    .all(|x| x.len() == 2 && x.bytes().all(|b| b.is_ascii_hexdigit()))
        }
        "DNS response status reported: " => v == "NOERROR",
        "DNS authoritative answer bit reported: " => matches!(v, "set" | "not set"),
        "SOA record TTL reported: " => v
            .strip_suffix(" seconds")
            .is_some_and(|x| decimal(x, u32::MAX)),
        "SOA serial reported: " => decimal(v, u32::MAX),
        "SOA timers reported: " => {
            let Some(t) = v.strip_suffix(" seconds") else {
                return false;
            };
            let mut parts = t.split(", ");
            ["refresh ", "retry ", "expire ", "minimum "]
                .iter()
                .all(|prefix| {
                    parts
                        .next()
                        .and_then(|x| x.strip_prefix(*prefix))
                        .is_some_and(|x| decimal(x, u32::MAX))
                })
                && parts.next().is_none()
        }
        "SSH public key algorithm reported: " => matches!(
            v,
            "RSA" | "DSA" | "ECDSA" | "ED25519" | "ED25519-SK" | "ECDSA-SK"
        ),
        "SSH public key length reported: " => v
            .strip_suffix(" bits")
            .is_some_and(|x| decimal(x, 16384) && x.parse::<u32>().is_ok_and(|n| n > 0)),
        "SSH public key SHA-256 fingerprint reported: " => {
            v.strip_prefix("SHA256:").is_some_and(|x| {
                x.len() == 43
                    && x.bytes()
                        .all(|b| b.is_ascii_alphanumeric() || b == b'+' || b == b'/')
                    && b"AEIMQUYcgkosw048".contains(&x.as_bytes()[42])
            })
        }
        p if p.starts_with("HTTP ") => matches!(
            v,
            "present in this response; effectiveness not assessed"
                | "not present in this response; effectiveness not assessed"
        ),
        _ => false,
    }
}
fn missing_summary_fields(kind: &str, notes: &str) -> Vec<&'static str> {
    let clauses: Vec<_> = notes.trim().trim_end_matches('.').split(". ").collect();
    let mut missing = Vec::new();
    let mut dates = [None, None];
    for (prefix, label) in metadata_fields(kind) {
        let mut values = clauses.iter().filter_map(|part| part.strip_prefix(*prefix));
        let value = values.next();
        if values.next().is_some() || !value.is_some_and(|v| summary_value_valid(prefix, v)) {
            missing.push(*label);
            continue;
        }
        if *prefix == "Certificate notBefore reported: " {
            dates[0] = value;
        }
        if *prefix == "Certificate notAfter reported: " {
            dates[1] = value;
        }
    }
    if let [Some(a), Some(b)] = dates {
        // Normalize optional milliseconds before comparing equal-format UTC strings.
        let normalize = |v: &str| {
            if v.len() == 20 {
                format!("{}.000Z", &v[..19])
            } else {
                v.to_owned()
            }
        };
        if normalize(a) > normalize(b) {
            missing.push("consistent validity interval");
        }
    }
    missing
}

fn match_rule(
    r: &Rule,
    s: &Service,
    f: &ScopedFacts<'_, '_>,
) -> Option<(Vec<String>, Vec<i64>, Vec<String>)> {
    if s.state != "open"
        || (!r.protocols.is_empty()
            && !r
                .protocols
                .iter()
                .any(|p| canonical(p) == canonical(&s.name)))
    {
        return None;
    }
    let mut reasons = vec!["Recorded open service matches protocol filter".into()];
    let mut selected = BTreeSet::<&str>::new();
    let mut selected_kinds = BTreeSet::<&str>::new();
    match r.condition.as_str() {
        "open" => {}
        "missing-fingerprint" => {
            if [&s.name, &s.product, &s.version].iter().all(|v| known(v)) {
                return None;
            }
            reasons.push("Fingerprint has missing fields".into());
        }
        "identity-observed" => {
            if !f.has_kind("identity") {
                return None;
            }
            selected_kinds.insert("identity");
            reasons.push("Identity recorded on this machine".into());
        }
        "entity-observed" => {
            let k = r.entity_kinds.as_ref()?;
            if !k.iter().any(|x| f.has_kind(x.as_str())) {
                return None;
            }
            selected_kinds.extend(k.iter().map(String::as_str));
            reasons
                .push("Observed entity kind matches host-wide or current-endpoint context".into());
        }
        _ => return None,
    }
    if !r.all_present.iter().all(|k| known(field_value(s, k)))
        || (!r.any_missing.is_empty() && !r.any_missing.iter().any(|k| !known(field_value(s, k))))
    {
        return None;
    }
    if !r.all_present.is_empty() {
        reasons.push(format!(
            "Recorded metadata present: {}",
            r.all_present.join(", ")
        ));
    }
    if !r.any_missing.is_empty() {
        reasons.push(format!(
            "Metadata not recorded: {}",
            r.any_missing
                .iter()
                .filter(|k| !known(field_value(s, k)))
                .cloned()
                .collect::<Vec<_>>()
                .join(", ")
        ));
    }
    if !r.all_entity_kinds.iter().all(|k| f.has_kind(k.as_str())) {
        return None;
    }
    if !r.all_entity_kinds.is_empty() {
        selected_kinds.extend(r.all_entity_kinds.iter().map(String::as_str));
        reasons.push(format!(
            "All observed kinds present in host-wide or current-endpoint context: {}",
            r.all_entity_kinds.join(", ")
        ));
    }
    if !r.any_missing_entity_kinds.is_empty() {
        let missing: Vec<_> = r
            .any_missing_entity_kinds
            .iter()
            .filter(|k| !f.has_kind(k.as_str()))
            .cloned()
            .collect();
        if missing.is_empty() {
            return None;
        }
        reasons.push(format!(
            "Not recorded in host-wide or current-endpoint context: {} (absence of evidence only)",
            missing.join(", ")
        ));
        selected_kinds.extend(r.any_missing_entity_kinds.iter().map(String::as_str));
    }
    if !r.endpoint_entity_kinds.is_empty() {
        if !r
            .endpoint_entity_kinds
            .iter()
            .all(|k| f.endpoint.kinds.contains(k.as_str()))
        {
            return None;
        }
        for e in &f.endpoint.entities {
            if r.endpoint_entity_kinds.contains(&e.data.kind) {
                selected.insert(e.id.as_str());
            }
        }
        reasons.push(format!(
            "Explicit endpoint facts at {}:{}: {}",
            s.transport,
            s.port,
            r.endpoint_entity_kinds.join(", ")
        ));
    }
    if let Some(kinds) = &r.endpoint_missing_entity_kinds {
        let missing: Vec<_> = kinds
            .iter()
            .filter(|k| !f.endpoint.kinds.contains(k.as_str()))
            .map(String::as_str)
            .collect();
        if missing.is_empty() {
            return None;
        }
        reasons.push(format!(
            "Not documented on this exact endpoint {}:{}: {} (absence of evidence only)",
            s.transport,
            s.port,
            missing.join(", ")
        ));
        for e in &f.endpoint.entities {
            if kinds.contains(&e.data.kind) {
                selected.insert(e.id.as_str());
            }
        }
    }
    if r.multiple_domain_labels == Some(true) {
        if !f.multiple_domains() {
            return None;
        }
        selected_kinds.insert("domain");
        reasons.push("Multiple distinct recorded domain labels; review their roles, not an asserted contradiction".into());
    }
    if let Some(kind) = r.metadata_evidence.as_ref().or(r.metadata_missing.as_ref()) {
        let endpoint = format!("{}:{}", s.transport, s.port);
        let mut found = false;
        for e in f.endpoint.metadata_for(&endpoint, kind) {
            if !e.data.notes.trim().is_empty() {
                selected.insert(e.id.as_str());
                found = true;
            }
        }
        if r.metadata_missing.is_some() {
            if found {
                return None;
            }
            reasons.push(format!(
                "No reviewed {kind} metadata recorded for {}:{}; absence of evidence only",
                s.transport, s.port
            ));
        } else {
            if !found {
                return None;
            }
            reasons.push(format!("Reviewed descriptive metadata recorded for {}:{}; interpretation remains unverified",s.transport,s.port));
        }
    }
    if let Some(kind) = r.metadata_incomplete.as_deref() {
        let endpoint = format!("{}:{}", s.transport, s.port);
        let mut missing = BTreeSet::new();
        for e in f.endpoint.metadata_for(&endpoint, kind) {
            let fields = missing_summary_fields(kind, &e.data.notes);
            if !fields.is_empty() {
                selected.insert(e.id.as_str());
                missing.extend(fields);
            }
        }
        if missing.is_empty() {
            return None;
        }
        reasons.push(format!("Recorded {kind} summary has missing, ambiguous or invalid documentary fields: {}; documentary completeness only",missing.into_iter().collect::<Vec<_>>().join(", ")));
    }
    let mut relation_ids = Vec::new();
    if let Some(p) = &r.relation {
        for rel in f.relations() {
            if rel.kind == p.kind.as_str()
                && rel.source.data.kind == p.source_kind
                && rel.target.data.kind == p.target_kind
            {
                relation_ids.push(rel.id);
                selected.insert(rel.source.id.as_str());
                selected.insert(rel.target.id.as_str());
            }
        }
        if relation_ids.is_empty() {
            return None;
        }
        reasons.push(format!(
            "Explicit local relation within host-wide or current-endpoint context: {} → {} ({})",
            p.source_kind, p.target_kind, p.kind
        ));
    }
    if r.command.as_deref() == Some("dns-soa")
        || r.id == "smtp-tls"
        || r.condition == "identity-observed"
    {
        selected_kinds.insert("domain");
    }
    for e in f.entities() {
        if selected_kinds.contains(e.data.kind.as_str()) {
            selected.insert(e.id.as_str());
        }
    }
    // Never return a silently truncated match: caller checks the evidence bound.
    relation_ids.sort_unstable();
    Some((
        selected.into_iter().map(str::to_owned).collect(),
        relation_ids,
        reasons,
    ))
}
/// Evaluate the same immutable snapshot pair used by the UI. No inferred edges, access, or mutation.
pub fn evaluate_review(
    snapshot: &WorkspaceSnapshot,
    graph: &GraphSnapshot,
    dir: &Path,
) -> Result<ReviewProjection, AppError> {
    if snapshot.schema_version != 1
        || graph.schema_version != 1
        || snapshot.hosts.len() > 2048
        || snapshot.services.len() > 16384
        || graph.entities.len() > 32768
        || graph.relations.len() > 32768
    {
        return Err(invalid("Unsupported or oversized review snapshot"));
    }
    let (registry, warnings) = registry(dir)?;
    let hosts: BTreeMap<String, _> = snapshot
        .hosts
        .iter()
        .map(|h| (h.id.to_string(), h))
        .collect();
    let entities: BTreeMap<&str, _> = graph
        .entities
        .iter()
        .filter(|e| observed(e))
        .map(|e| (e.id.as_str(), e))
        .collect();
    let mut local: BTreeMap<String, HostFacts<'_>> = BTreeMap::new();
    let mut anchored: BTreeMap<String, BTreeMap<&str, HostFacts<'_>>> = BTreeMap::new();
    for e in entities.values() {
        if let Some(h) = e.data.host_id.as_ref() {
            let f = match e.data.endpoint.as_deref() {
                Some(endpoint) => anchored
                    .entry(h.to_string())
                    .or_default()
                    .entry(endpoint)
                    .or_insert_with(HostFacts::new),
                None => local.entry(h.to_string()).or_insert_with(HostFacts::new),
            };
            f.add(*e);
        }
    }
    for r in &graph.relations {
        let (Some(a), Some(b)) = (
            entities.get(r.data.source_id.as_str()),
            entities.get(r.data.target_id.as_str()),
        ) else {
            continue;
        };
        let (Some(ah), Some(bh)) = (a.data.host_id.as_ref(), b.data.host_id.as_ref()) else {
            continue;
        };
        if ah != bh {
            continue;
        }
        // Different explicit endpoints are a cross-service relation: retain in the graph,
        // but do not use it as evidence for a single endpoint's local rule.
        let endpoint = match (a.data.endpoint.as_deref(), b.data.endpoint.as_deref()) {
            (Some(x), Some(y)) if x != y => continue,
            (Some(x), _) | (_, Some(x)) => Some(x),
            (None, None) => None,
        };
        let f = match endpoint {
            Some(endpoint) => anchored
                .entry(ah.to_string())
                .or_default()
                .entry(endpoint)
                .or_insert_with(HostFacts::new),
            None => local.entry(ah.to_string()).or_insert_with(HostFacts::new),
        };
        f.relations.push(LocalRelation {
            id: r.id,
            kind: r.data.kind.as_str(),
            source: *a,
            target: *b,
        });
    }
    // Index explicit protocol labels once per registry snapshot. Aliases in one rule
    // must not produce duplicate candidates. Generic rules remain available to every endpoint.
    let mut general: Vec<(&String, &Registered)> = Vec::new();
    let mut by_protocol: BTreeMap<String, Vec<(&String, &Registered)>> = BTreeMap::new();
    for (key, r) in &registry {
        if r.entry.rule.protocols.is_empty() {
            general.push((key, r));
            continue;
        }
        let labels: BTreeSet<_> = r
            .entry
            .rule
            .protocols
            .iter()
            .map(|p| canonical(p))
            .collect();
        for label in labels {
            by_protocol.entry(label).or_default().push((key, r));
        }
    }
    let empty = HostFacts::new();
    let mut matches = Vec::new();
    for s in &snapshot.services {
        let h = s.host_id.to_string();
        if !hosts.contains_key(&h) {
            return Err(invalid("Service references unknown host"));
        }
        if s.state != "open" {
            continue;
        }
        let endpoint = format!("{}:{}", s.transport, s.port);
        let scoped = ScopedFacts {
            host: local.get(&h).unwrap_or(&empty),
            endpoint: anchored
                .get(&h)
                .and_then(|v| v.get(endpoint.as_str()))
                .unwrap_or(&empty),
        };
        let protocol = canonical(&s.name);
        let specific = by_protocol.get(&protocol).map(Vec::as_slice).unwrap_or(&[]);
        for &(key, r) in general.iter().chain(specific.iter()) {
            if let Some((entity_ids, relation_ids, reasons)) = match_rule(&r.entry.rule, s, &scoped)
            {
                if entity_ids.len() > MAX_RULE_EVIDENCE || relation_ids.len() > MAX_RULE_EVIDENCE {
                    return Err(invalid(
                        "Review evidence limit exceeded; narrow the assessment snapshot",
                    ));
                }
                let domains: Vec<&str> = scoped
                    .entities()
                    .filter(|e| e.data.kind == "domain" && entity_ids.contains(&e.id))
                    .map(|e| e.data.label.as_str())
                    .collect();
                let template = r.entry.rule.command.as_deref().and_then(|kind| {
                    super::review_templates::resolve(
                        kind,
                        &hosts[&h].address,
                        &s.transport,
                        s.port,
                        &protocol,
                        &domains,
                    )
                });
                let rule = &r.entry.rule;
                let unresolved = template.as_ref().is_some_and(|t| !t.missing.is_empty());
                let priority = rule
                    .priority
                    .saturating_sub(if unresolved { 15 } else { 0 });
                let priority_reason = format!(
                    "Base information priority {}{}; not a vulnerability score",
                    rule.priority,
                    if unresolved {
                        " - 15 (command parameters unresolved)"
                    } else {
                        ""
                    }
                );
                let data_gap = rule.condition == "missing-fingerprint"
                    || !rule.any_missing.is_empty()
                    || !rule.any_missing_entity_kinds.is_empty()
                    || rule.metadata_missing.is_some()
                    || rule.metadata_incomplete.is_some()
                    || rule.endpoint_missing_entity_kinds.is_some()
                    || unresolved;
                matches.push(Match {
                    host_id: h.clone(),
                    endpoint: format!("{}:{}", s.transport, s.port),
                    rule_id: key.clone(),
                    entity_ids,
                    relation_ids,
                    reasons,
                    template,
                    priority,
                    priority_reason,
                    data_gap,
                });
                if matches.len() > MAX_MATCHES {
                    return Err(invalid("Review match limit exceeded"));
                }
            }
        }
    }
    matches.sort_by(|a, b| {
        (&a.host_id, &a.endpoint, &a.rule_id).cmp(&(&b.host_id, &b.endpoint, &b.rule_id))
    });
    let mut relations = Vec::new();
    for r in &graph.relations {
        let (Some(a), Some(b)) = (
            entities.get(r.data.source_id.as_str()),
            entities.get(r.data.target_id.as_str()),
        ) else {
            continue;
        };
        let (Some(ah), Some(bh)) = (a.data.host_id.as_ref(), b.data.host_id.as_ref()) else {
            continue;
        };
        let (ah, bh) = (ah.to_string(), bh.to_string());
        if ah == bh {
            continue;
        }
        let (Some(ha), Some(hb)) = (hosts.get(&ah), hosts.get(&bh)) else {
            continue;
        };
        relations.push(RelationReview {
            id: r.id,
            source_host: ah,
            target_host: bh,
            facts: vec![
                format!(
                    "Source: {} · {} · {}",
                    ha.address, a.data.label, a.data.provenance
                ),
                format!(
                    "Target: {} · {} · {}",
                    hb.address, b.data.label, b.data.provenance
                ),
                format!("Recorded relation: {} · {}", r.data.kind, r.data.provenance),
            ],
            basis: serde_json::json!([
                r.id,
                &r.data,
                &a.id,
                a.revision,
                &a.data,
                &b.id,
                b.revision,
                &b.data,
                &ha.address,
                &hb.address
            ]),
        });
        if relations.len() > MAX_MATCHES {
            return Err(invalid("Cross-host review limit exceeded"));
        }
    }
    relations.sort_by_key(|r| r.id);
    drop(by_protocol);
    drop(general);
    Ok(ReviewProjection {
        schema_version: 1,
        directory: dir.display().to_string(),
        warnings,
        rules: registry.into_values().collect(),
        matches,
        relations,
    })
}
