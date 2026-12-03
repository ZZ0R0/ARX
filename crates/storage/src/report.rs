use arx_contracts::WorkspaceSnapshot;
use std::fmt::Write;
// Escape Markdown and HTML syntax in user-controlled text. Do not infer findings.
pub(super) fn safe(s: &str) -> String {
    s.chars()
        .flat_map(|c| match c {
            '<' => "&lt;".chars().collect::<Vec<_>>(),
            '>' => "&gt;".chars().collect(),
            '&' => "&amp;".chars().collect(),
            '\n' | '\r' => vec![' '],
            c if c.is_ascii_punctuation() => vec!['\\', c],
            c => vec![c],
        })
        .collect()
}
pub fn markdown(s: &WorkspaceSnapshot) -> String {
    let mut out = String::new();
    let _ = writeln!(
        out,
        "# Assessment report — {}\n\nDraft. Manual review required. Only recorded facts and findings are included.\n\n## Scope and inventory\n",
        safe(&s.workspace.name)
    );
    for h in &s.hosts {
        let _ = writeln!(
            out,
            "### {} — {}\n\nOS: {}\n",
            safe(&h.address),
            safe(&h.label),
            safe(&h.os)
        );
        for v in s.services.iter().filter(|v| v.host_id == h.id) {
            let _ = writeln!(
                out,
                "- {}/{}: {} {} {} — {} ({})",
                v.port,
                safe(&v.transport),
                safe(&v.name),
                safe(&v.product),
                safe(&v.version),
                safe(&v.state),
                safe(&v.source)
            );
        }
        let _ = writeln!(out, "\n#### Observations\n");
        for n in s.observations.iter().filter(|n| n.host_id == h.id) {
            let _ = writeln!(out, "- {}: {}", safe(&n.created_at), safe(&n.text));
        }
        let _ = writeln!(out);
    }
    let _ = writeln!(out, "## Recorded findings\n");
    for f in &s.findings {
        let host = s
            .hosts
            .iter()
            .find(|h| h.id == f.host_id)
            .map(|h| h.address.as_str())
            .unwrap_or("unknown");
        let _ = writeln!(
            out,
            "### {} ({})\n\nHost: {}\n\nEvidence: {}\n\nRemediation: {}\n",
            safe(&f.title),
            safe(&f.severity),
            safe(host),
            safe(&f.evidence),
            safe(&f.remediation)
        );
    }
    out
}

/// Append explicitly recorded graph and investigation data; never infer findings.
pub fn graph_markdown(g: &arx_contracts::GraphSnapshot) -> String {
    let mut out = String::from("\n## Knowledge graph — recorded entities and hypotheses\n\n");
    for e in &g.entities {
        let _ = writeln!(
            out,
            "- {} ({}, {}), source: {}; host ID: {}; notes: {}",
            safe(&e.data.label),
            safe(&e.data.kind),
            safe(&format!(
                "{}{}",
                e.data.confidence,
                if e.archived { "; archived" } else { "" }
            )),
            safe(&e.data.provenance),
            e.data
                .host_id
                .map(|h| h.to_string())
                .unwrap_or_else(|| "workspace-wide".into()),
            safe(&e.data.notes)
        );
    }
    let _ = writeln!(out, "\n## Recorded relationships\n");
    for r in &g.relations {
        let source = g
            .entities
            .iter()
            .find(|e| e.id == r.data.source_id)
            .map(|e| e.data.label.as_str())
            .unwrap_or("unknown");
        let target = g
            .entities
            .iter()
            .find(|e| e.id == r.data.target_id)
            .map(|e| e.data.label.as_str())
            .unwrap_or("unknown");
        let _ = writeln!(
            out,
            "- {} — {} — {}; source: {}",
            safe(source),
            safe(&r.data.kind),
            safe(target),
            safe(&r.data.provenance)
        );
    }
    let _ = writeln!(out, "\n## Investigation journal\n");
    for i in &g.investigations {
        let _ = writeln!(
            out,
            "### {} ({})\n\nPlan: {}\n\nResult: {}\n",
            safe(&i.title),
            safe(&i.status),
            safe(&i.notes),
            safe(&i.result)
        );
        if let Some(r) = &i.reference {
            let _ = writeln!(
                out,
                "Reference: {} / {} — revision {} — {} — SHA-256 `{}`\n",
                safe(&r.pack_id),
                safe(&r.entry_id),
                safe(&r.revision),
                safe(&r.reference),
                safe(&r.pack_sha256)
            );
        }
    }
    out
}
