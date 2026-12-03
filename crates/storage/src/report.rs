use arx_contracts::WorkspaceSnapshot;
use std::fmt::Write;
// Escape Markdown and HTML syntax in user-controlled text. Do not infer findings.
fn safe(s: &str) -> String {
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
