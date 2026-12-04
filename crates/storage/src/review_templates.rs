//! Fixed diagnostic templates. Render only; no process execution in this module.
use serde::Serialize;
use std::{collections::BTreeSet, net::IpAddr};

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
