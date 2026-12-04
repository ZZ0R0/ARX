//! Fixed diagnostic templates. Render only; no process execution in this module.
use serde::{Deserialize, Serialize};
use std::{collections::BTreeSet, net::IpAddr, sync::OnceLock};

#[derive(Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub(super) struct DiagnosticSpec {
    id: String,
    tool: String,
    protocols: Vec<String>,
    transports: Vec<String>,
    adapter: Option<String>,
    local_pack: bool,
    description: String,
}
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Manifest {
    schema_version: u32,
    diagnostics: Vec<DiagnosticSpec>,
}
const IDS: [&str; 6] = [
    "http-head",
    "dns-soa",
    "smtp-starttls",
    "smtp-tls",
    "ldap-tls",
    "implicit-tls",
];
static REGISTRY: OnceLock<Option<Manifest>> = OnceLock::new();
fn manifest() -> Option<&'static Manifest> {
    REGISTRY
        .get_or_init(|| {
            let m: Manifest = serde_json::from_str(include_str!(concat!(
                env!("CARGO_MANIFEST_DIR"),
                "/../../knowledge/review/diagnostics.json"
            )))
            .ok()?;
            let ids: BTreeSet<_> = m.diagnostics.iter().map(|d| d.id.as_str()).collect();
            if m.schema_version != 1
                || m.diagnostics.len() != IDS.len()
                || ids != IDS.into_iter().collect::<BTreeSet<_>>()
            {
                return None;
            }
            for d in &m.diagnostics {
                // Fixed renderers remain the authority for executable syntax and capabilities.
                let (tool, protocols, transports, adapter, local): (
                    &str,
                    &[&str],
                    &[&str],
                    Option<&str>,
                    bool,
                ) = match d.id.as_str() {
                    "http-head" => ("curl", &["http", "https"], &["tcp"], Some("http"), true),
                    "dns-soa" => ("dig", &["dns"], &["tcp", "udp"], Some("dns-soa"), true),
                    "smtp-starttls" => (
                        "openssl",
                        &["smtp", "submission", "smtps"],
                        &["tcp"],
                        None,
                        false,
                    ),
                    "smtp-tls" => ("openssl", &["smtps"], &["tcp"], None, false),
                    "ldap-tls" => ("openssl", &["ldaps"], &["tcp"], None, false),
                    "implicit-tls" => (
                        "openssl",
                        &["https", "smtps", "ldaps", "imaps", "pop3s"],
                        &["tcp"],
                        None,
                        false,
                    ),
                    _ => return None,
                };
                if d.tool != tool
                    || d.protocols
                        .iter()
                        .map(String::as_str)
                        .collect::<Vec<_>>()
                        .as_slice()
                        != protocols
                    || d.transports
                        .iter()
                        .map(String::as_str)
                        .collect::<Vec<_>>()
                        .as_slice()
                        != transports
                    || d.adapter.as_deref() != adapter
                    || d.local_pack != local
                    || d.description.trim().is_empty()
                    || d.description.contains('\0')
                    || d.description.len() > 1024
                {
                    return None;
                }
            }
            Some(m)
        })
        .as_ref()
}
pub(super) fn catalog() -> Option<&'static [DiagnosticSpec]> {
    Some(manifest()?.diagnostics.as_slice())
}
pub(super) fn known(kind: &str) -> bool {
    spec(kind).is_some()
}
fn spec(kind: &str) -> Option<&'static DiagnosticSpec> {
    catalog()?.iter().find(|d| d.id == kind)
}
pub(super) fn local_binding(
    kind: &str,
    protocols: &[String],
    metadata_missing: Option<&str>,
) -> bool {
    let Some(d) = spec(kind) else {
        return false;
    };
    d.local_pack
        && !protocols.is_empty()
        && d.adapter.as_deref() == metadata_missing
        && protocols.iter().all(|p| d.protocols.contains(p))
}

#[derive(Serialize)]
pub(super) struct Template {
    title: &'static str,
    syntax: &'static str,
    command: Option<String>,
    pub(super) missing: Vec<String>,
    note: &'static str,
}
fn quote(value: &str) -> String {
    format!("'{}'", value.replace('\'', "'\"'\"'"))
}
fn valid_dns(value: &str) -> bool {
    !value.is_empty()
        && value.len() <= 253
        && value.split('.').all(|label| {
            !label.is_empty()
                && label.len() <= 63
                && label.as_bytes()[0].is_ascii_alphanumeric()
                && label.as_bytes()[label.len() - 1].is_ascii_alphanumeric()
                && label
                    .bytes()
                    .all(|b| b.is_ascii_alphanumeric() || b == b'-')
        })
}
/// Inputs are existing recorded endpoint facts, never inferred addresses or credentials.
pub(super) fn resolve(
    kind: &str,
    address: &str,
    transport: &str,
    port: u16,
    protocol: &str,
    domains: &[&str],
) -> Option<Template> {
    let descriptor = spec(kind)?;
    if !descriptor.protocols.iter().any(|p| p == protocol) {
        return None;
    }
    let ip = address.parse::<IpAddr>().ok();
    let authority = ip.map(|i| match i {
        IpAddr::V4(_) => format!("{i}:{port}"),
        IpAddr::V6(_) => format!("[{i}]:{port}"),
    });
    let mut missing = Vec::new();
    if ip.is_none() || port == 0 {
        missing.push("Valid recorded endpoint".into());
    }
    let (title, syntax, note, command) = match kind {
        "http-head" if matches!(protocol, "http" | "https") => {
            if transport != "tcp" {
                missing.push("TCP endpoint required".into());
            }
            (
                "Single HTTP response",
                "curl --disable --noproxy '*' --head --max-time 10 -- '<scheme>://<address>:<port>/'",
                "One request; no redirects, credentials or certificate-validation bypass. Confirm scope before copying.",
                authority.map(|a| {
                    format!(
                        "curl --disable --noproxy '*' --head --max-time 10 -- {}",
                        quote(&format!("{protocol}://{a}/"))
                    )
                }),
            )
        }
        "smtp-starttls" if matches!(protocol, "smtp" | "submission" | "smtps") => {
            if transport != "tcp" {
                missing.push("TCP endpoint required".into());
            }
            let mode = if protocol == "smtps" {
                ""
            } else {
                " -starttls smtp"
            };
            (
                "Transport handshake",
                "timeout 10s openssl s_client -connect '<address>:<port>' [-starttls smtp] -brief </dev/null",
                "No login or message submission. Negotiation evidence is not a trust or authorization decision.",
                authority.map(|a| {
                    format!(
                        "timeout 10s openssl s_client -connect {}{mode} -brief </dev/null",
                        quote(&a)
                    )
                }),
            )
        }
        "smtp-tls" | "ldap-tls"
            if (kind == "smtp-tls" && protocol == "smtps")
                || (kind == "ldap-tls" && protocol == "ldaps") =>
        {
            if transport != "tcp" {
                missing.push("TCP endpoint required".into());
            }
            (
                "Transport handshake",
                "timeout 10s openssl s_client -connect '<address>:<port>' -brief </dev/null",
                "Handshake only; no authentication or certificate trust decision.",
                authority.map(|a| {
                    format!(
                        "timeout 10s openssl s_client -connect {} -brief </dev/null",
                        quote(&a)
                    )
                }),
            )
        }
        "implicit-tls" if matches!(protocol, "https" | "smtps" | "ldaps" | "imaps" | "pop3s") => {
            if transport != "tcp" {
                missing.push("TCP endpoint required".into());
            }
            (
                "Single TLS transport handshake",
                "timeout 10s openssl s_client -connect '<address>:<port>' -brief </dev/null",
                "No login or application requests. Without SNI, the server may return a default certificate. This is not a certificate trust decision.",
                authority.map(|a| {
                    format!(
                        "timeout 10s openssl s_client -connect {} -brief </dev/null",
                        quote(&a)
                    )
                }),
            )
        }
        "dns-soa" if protocol == "dns" => {
            if !matches!(transport, "tcp" | "udp") {
                missing.push("TCP or UDP endpoint required".into());
            }
            let names: BTreeSet<_> = domains
                .iter()
                .map(|s| s.strip_suffix('.').unwrap_or(s).to_ascii_lowercase())
                .collect();
            if names.iter().any(|s| !valid_dns(s)) {
                missing.push("Resolve invalid domain observation".into());
            }
            if names.len() != 1 {
                missing.push(if names.is_empty() {
                    "Observed domain on this machine".into()
                } else {
                    "Resolve multiple observed domain names".into()
                });
            }
            let mode = if transport == "tcp" { " +tcp" } else { "" };
            (
                "Single non-recursive SOA query",
                "dig -r @<address> -p <port> +norecurse +time=2 +tries=1 <domain> SOA",
                "Only the recorded endpoint; no recursion or new target discovery.",
                ip.and_then(|i| {
                    names.iter().next().map(|n| {
                        format!(
                            "dig -r {} -p {port}{mode} +norecurse +time=2 +tries=1 {} SOA",
                            quote(&format!("@{i}")),
                            quote(&format!("{n}."))
                        )
                    })
                }),
            )
        }
        _ => return None,
    };
    Some(Template {
        title,
        syntax,
        note,
        command: if missing.is_empty() { command } else { None },
        missing,
    })
}
