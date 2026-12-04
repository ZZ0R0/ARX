//! Offline documentary import of NVD 2.0 pages. No asset matching or applicability verdict.
use super::{Result, field, invalid};
use arx_contracts::{KnowledgeEntry, KnowledgePack};
use serde_json::Value;
use sha2::{Digest, Sha256};
use std::{collections::BTreeSet, fmt::Write};

fn text<'a>(v: &'a Value, key: &str) -> &'a str {
    v.get(key).and_then(Value::as_str).unwrap_or("")
}
fn digest(s: &str) -> String {
    format!("{:x}", Sha256::digest(s.as_bytes()))
}
fn bounded(v: &Value, key: &str, max: usize, fallback: &str) -> Result<String> {
    let raw = text(v, key);
    field(
        if raw.trim().is_empty() { fallback } else { raw },
        max,
        true,
    )
}
fn cve_id(id: &str) -> bool {
    let mut p = id.split('-');
    p.next() == Some("CVE")
        && p.next()
            .is_some_and(|s| s.len() == 4 && s.bytes().all(|b| b.is_ascii_digit()))
        && p.next()
            .is_some_and(|s| (4..=19).contains(&s.len()) && s.bytes().all(|b| b.is_ascii_digit()))
        && p.next().is_none()
}
fn cpe_name(s: &str) -> bool {
    let Some(rest) = s.strip_prefix("cpe:2.3:") else {
        return false;
    };
    if rest.len() > 8192 || rest.chars().any(|c| c.is_control() || c.is_whitespace()) {
        return false;
    }
    let mut escaped = false;
    let mut fields = 1usize;
    let mut len = 0usize;
    for c in rest.chars() {
        if escaped {
            escaped = false;
            len += 1;
            continue;
        }
        if c == '\\' {
            escaped = true;
            continue;
        }
        if c == ':' {
            if len == 0 {
                return false;
            }
            fields += 1;
            len = 0;
        } else {
            len += 1;
        }
    }
    !escaped
        && fields == 11
        && len > 0
        && matches!(rest.split(':').next(), Some("a" | "o" | "h" | "*" | "-"))
}
fn english(v: &Value, key: &str, field_name: &str, max: usize, fallback: &str) -> Result<String> {
    let value = v
        .get(key)
        .and_then(Value::as_array)
        .and_then(|a| a.iter().find(|r| text(r, "lang") == "en"));
    match value {
        Some(r) => bounded(r, field_name, max, fallback),
        None => field(fallback, max, true),
    }
}
fn array<'a>(v: &'a Value, key: &str) -> Result<&'a [Value]> {
    match v.get(key) {
        None => Ok(&[]),
        Some(a) => a
            .as_array()
            .map(Vec::as_slice)
            .ok_or_else(|| invalid("Invalid NVD configuration array")),
    }
}
fn group(
    node: &Value,
    path: &str,
    depth: usize,
    count: &mut usize,
    out: &mut String,
) -> Result<()> {
    if depth > 8 || !node.is_object() || *count >= 512 {
        return Err(invalid("NVD configuration exceeds review limits"));
    }
    *count += 1;
    let op = match node.get("operator") {
        None => "unspecified",
        Some(v) => match v.as_str() {
            Some("AND") => "AND",
            Some("OR") => "OR",
            _ => return Err(invalid("Invalid NVD configuration operator")),
        },
    };
    let negate = match node.get("negate") {
        None => false,
        Some(v) => v
            .as_bool()
            .ok_or_else(|| invalid("Invalid NVD configuration negate flag"))?,
    };
    let _ = writeln!(out, "\nGroup {path}: operator {op}; negate {negate}.\n");
    for (i, row) in array(node, "cpeMatch")?.iter().enumerate() {
        if *count >= 512 {
            return Err(invalid("NVD configuration exceeds review limits"));
        }
        *count += 1;
        let criterion = text(row, "criteria");
        if !cpe_name(criterion) {
            return Err(invalid("Invalid NVD CPE criterion"));
        }
        let vulnerable = row
            .get("vulnerable")
            .and_then(Value::as_bool)
            .ok_or_else(|| invalid("Missing NVD criterion flag"))?;
        let _ = writeln!(
            out,
            "- {path}.m{}: vulnerable flag {vulnerable}; criterion: `{criterion}`",
            i + 1
        );
        for k in [
            "versionStartIncluding",
            "versionStartExcluding",
            "versionEndIncluding",
            "versionEndExcluding",
        ] {
            if let Some(v) = row.get(k) {
                let s = v
                    .as_str()
                    .ok_or_else(|| invalid("Invalid NVD version boundary"))?;
                if s.is_empty() || s.len() > 512 || s.chars().any(char::is_control) {
                    return Err(invalid("Invalid NVD version boundary"));
                }
                let _ = writeln!(out, "  {k}: {s}");
            }
        }
        let match_id = text(row, "matchCriteriaId");
        if !match_id.is_empty() {
            if match_id.len() > 64 || !match_id.bytes().all(|b| b.is_ascii_hexdigit() || b == b'-')
            {
                return Err(invalid("Invalid NVD match criteria identifier"));
            }
            let _ = writeln!(out, "  Match criteria ID: {match_id}");
        }
        if out.len() > 120_000 {
            return Err(invalid(
                "NVD reference exceeds document limit; review this advisory separately",
            ));
        }
    }
    for key in ["nodes", "children"] {
        for (i, child) in array(node, key)?.iter().enumerate() {
            group(
                child,
                &format!("{path}.{key}{}", i + 1),
                depth + 1,
                count,
                out,
            )?;
        }
    }
    Ok(())
}

pub(super) fn import_page(raw: &str, kind: &str, shard: &str) -> Result<KnowledgePack> {
    if shard.is_empty()
        || shard.len() > 48
        || !shard.as_bytes()[0].is_ascii_alphanumeric()
        || !shard
            .bytes()
            .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'-')
    {
        return Err(invalid(
            "NVD shard must be a lowercase alphanumeric label up to 48 characters",
        ));
    }
    let v: Value = serde_json::from_str(raw).map_err(|_| invalid("Invalid NVD JSON"))?;
    let (key, inner, expected_format) = match kind {
        "nvd-cve" => ("vulnerabilities", "cve", "NVD_CVE"),
        "nvd-cpe" => ("products", "cpe", "NVD_CPE"),
        _ => return Err(invalid("Unknown NVD reference format")),
    };
    if text(&v, "version") != "2.0" || text(&v, "format") != expected_format {
        return Err(invalid("Expected the corresponding NVD 2.0 JSON page"));
    }
    let items = array(&v, key)?;
    if items.is_empty() || items.len() > 20_000 {
        return Err(invalid("NVD page must contain 1–20000 records"));
    }
    let mut entries = Vec::with_capacity(items.len());
    let mut seen = BTreeSet::new();
    let mut document_bytes = 0usize;
    for item in items {
        let r = item
            .get(inner)
            .filter(|r| r.is_object())
            .ok_or_else(|| invalid("Missing NVD record"))?;
        let modified = bounded(r, "lastModified", 128, "Not supplied")?;
        let entry = if kind == "nvd-cve" {
            let id = text(r, "id");
            if !cve_id(id) {
                return Err(invalid("Invalid NVD CVE identifier"));
            }
            let status = bounded(r, "vulnStatus", 120, "Unknown")?;
            let description = english(
                r,
                "descriptions",
                "value",
                65_536,
                "No English description supplied",
            )?;
            let mut body = format!(
                "# {id}\n\nStatus: {status}\n\nLast modified: {modified}\n\n{description}\n\n## Published configuration criteria\n\nDocumentary reference only. Group labels preserve hierarchy. A criterion flag is not an observation or an applicability verdict. Check vendor patch records, version semantics, other required components and source revision independently.\n"
            );
            let configs = array(r, "configurations")?;
            if configs.is_empty() {
                body.push_str("\nNo configuration criteria supplied in this source revision.\n");
            } else {
                let mut count = 0;
                for (i, c) in configs.iter().enumerate() {
                    group(c, &format!("C{}", i + 1), 0, &mut count, &mut body)?;
                }
            }
            if body.len() > 131_072 {
                return Err(invalid("NVD reference exceeds document limit"));
            }
            KnowledgeEntry {
                id: id.into(),
                title: id.into(),
                body,
                reference: format!("https://nvd.nist.gov/vuln/detail/{id}"),
                category: "advisory".into(),
                tags: vec!["CVE".into(), status],
            }
        } else {
            let name = text(r, "cpeName");
            if !cpe_name(name) {
                return Err(invalid("Invalid NVD CPE name"));
            }
            let deprecated = r
                .get("deprecated")
                .and_then(Value::as_bool)
                .ok_or_else(|| invalid("Missing CPE deprecation flag"))?;
            let title = english(r, "titles", "title", 300, "CPE product record")?;
            let body = format!(
                "# Product dictionary entry\n\nExact CPE name: `{name}`\n\nDeprecated: {deprecated}\n\nLast modified: {modified}\n\nDictionary identity only; not evidence of installation or vulnerability."
            );
            KnowledgeEntry {
                id: format!("CPE-{}", digest(name)),
                title,
                body,
                reference: "https://nvd.nist.gov/products/cpe".into(),
                category: "product-dictionary".into(),
                tags: vec![
                    "CPE".into(),
                    if deprecated { "deprecated" } else { "active" }.into(),
                ],
            }
        };
        if !seen.insert(entry.id.clone()) {
            return Err(invalid("Duplicate NVD record in page"));
        }
        document_bytes = document_bytes.saturating_add(entry.body.len());
        if document_bytes > 64 * 1024 * 1024 {
            return Err(invalid(
                "Converted NVD page exceeds 64 MiB of reference documents; split the page",
            ));
        }
        entries.push(entry);
    }
    entries.sort_by(|a, b| a.id.cmp(&b.id));
    Ok(KnowledgePack {
        schema_version: 1,
        id: format!("{kind}-{shard}"),
        revision: digest(raw),
        title: format!("{expected_format} reference — {shard}"),
        entries,
    })
}
