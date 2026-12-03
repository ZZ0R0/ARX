use arx_contracts::{AppError, ErrorCode};
use std::net::IpAddr;

pub(crate) const MAX_XML: usize = 8 * 1024 * 1024;
pub(crate) struct ScanHost {
    pub addresses: Vec<IpAddr>,
    pub services: Vec<ScanService>,
}
pub(crate) struct ScanService {
    pub transport: String,
    pub port: u16,
    pub name: String,
    pub product: String,
    pub version: String,
    pub state: String,
}
fn bad() -> AppError {
    AppError::new(ErrorCode::InvalidInput, "Invalid or unsupported Nmap XML")
}
fn field(node: Option<roxmltree::Node<'_, '_>>, key: &str) -> String {
    node.and_then(|n| n.attribute(key))
        .unwrap_or("")
        .chars()
        .take(512)
        .collect()
}
pub(crate) fn parse(xml: &str) -> Result<Vec<ScanHost>, AppError> {
    if xml.len() > MAX_XML {
        return Err(bad());
    }
    // Nmap emits a harmless bare DOCTYPE. Remove only that exact declaration;
    // all remaining DTDs are rejected by roxmltree's default policy.
    let clean = xml.replacen("<!DOCTYPE nmaprun>", "", 1);
    let doc = roxmltree::Document::parse_with_options(
        &clean,
        roxmltree::ParsingOptions {
            allow_dtd: false,
            nodes_limit: 200_000,
        },
    )
    .map_err(|_| bad())?;
    let root = doc.root_element();
    if !root.has_tag_name("nmaprun") {
        return Err(bad());
    }
    let mut hosts = Vec::new();
    let mut total = 0usize;
    for node in root.children().filter(|n| n.has_tag_name("host")) {
        if hosts.len() >= 4096 {
            return Err(bad());
        }
        let addresses = node
            .children()
            .filter(|n| n.has_tag_name("address"))
            .filter_map(|n| n.attribute("addr")?.parse().ok())
            .collect::<Vec<IpAddr>>();
        let mut services = Vec::new();
        if let Some(ports) = node.children().find(|n| n.has_tag_name("ports")) {
            for p in ports.children().filter(|n| n.has_tag_name("port")) {
                total += 1;
                if total > 50_000 {
                    return Err(bad());
                }
                let transport = p.attribute("protocol").ok_or_else(bad)?;
                if !matches!(transport, "tcp" | "udp" | "sctp") {
                    continue;
                }
                let port = p
                    .attribute("portid")
                    .and_then(|v| v.parse::<u16>().ok())
                    .filter(|v| *v != 0)
                    .ok_or_else(bad)?;
                let state = p
                    .children()
                    .find(|n| n.has_tag_name("state"))
                    .and_then(|n| n.attribute("state"))
                    .ok_or_else(bad)?;
                if !matches!(
                    state,
                    "open"
                        | "closed"
                        | "filtered"
                        | "unfiltered"
                        | "open|filtered"
                        | "closed|filtered"
                ) {
                    return Err(bad());
                }
                let service = p.children().find(|n| n.has_tag_name("service"));
                services.push(ScanService {
                    transport: transport.to_owned(),
                    port,
                    name: field(service, "name"),
                    product: field(service, "product"),
                    version: field(service, "version"),
                    state: state.to_owned(),
                });
            }
        }
        hosts.push(ScanHost {
            addresses,
            services,
        });
    }
    Ok(hosts)
}

// Normal console output is deliberately treated as a lower fidelity source.
// Preserve the entire VERSION column, without guessing where a product ends.
pub(crate) fn parse_text(raw: &str) -> Result<Vec<ScanHost>, AppError> {
    if raw.len() > MAX_XML || raw.contains('\0') {
        return Err(bad());
    }
    let mut hosts: Vec<ScanHost> = Vec::new();
    let mut table = false;
    let mut has_version = false;
    let mut total = 0usize;
    let mut seen = std::collections::HashSet::new();
    for line in raw.lines().map(str::trim) {
        if let Some(report) = line.strip_prefix("Nmap scan report for ") {
            if hosts.len() >= 4096 {
                return Err(bad());
            }
            let address = report.parse::<IpAddr>().ok().or_else(|| {
                let (_, suffix) = report.rsplit_once(" (")?;
                suffix.strip_suffix(')')?.parse().ok()
            });
            // Unknown address is kept as a skipped host, never assigned to the selected host.
            hosts.push(ScanHost {
                addresses: address.into_iter().collect(),
                services: Vec::new(),
            });
            table = false;
            seen.clear();
            continue;
        }
        if line.starts_with("PORT ") || line.starts_with("PORT\t") {
            let words: Vec<_> = line.split_whitespace().collect();
            table = words.starts_with(&["PORT", "STATE", "SERVICE"]);
            has_version = words.get(3) == Some(&"VERSION");
            continue;
        }
        if !table {
            continue;
        }
        if line.is_empty() {
            table = false;
            continue;
        }
        if line.starts_with('|') {
            continue;
        }
        let mut words = line.split_whitespace();
        let Some((number, transport)) = words.next().and_then(|v| v.split_once('/')) else {
            table = false;
            continue;
        };
        let Ok(port) = number.parse::<u16>() else {
            continue;
        };
        if port == 0 || !matches!(transport, "tcp" | "udp" | "sctp") {
            continue;
        }
        let Some(state) = words.next() else {
            return Err(bad());
        };
        if !matches!(
            state,
            "open" | "closed" | "filtered" | "unfiltered" | "open|filtered" | "closed|filtered"
        ) {
            return Err(bad());
        }
        let Some(name) = words.next() else {
            return Err(bad());
        };
        let Some(host) = hosts.last_mut() else {
            return Err(bad());
        };
        total += 1;
        if total > 50_000 || !seen.insert((port, transport)) {
            return Err(bad());
        }
        let product = if has_version {
            words.collect::<Vec<_>>().join(" ")
        } else {
            String::new()
        };
        host.services.push(ScanService {
            transport: transport.to_owned(),
            port,
            name: name.chars().take(128).collect(),
            product: product.chars().take(128).collect(),
            version: String::new(),
            state: state.to_owned(),
        });
    }
    if hosts.is_empty() {
        return Err(bad());
    }
    Ok(hosts)
}

pub(crate) fn parse_format(raw: &str, format: &str) -> Result<Vec<ScanHost>, AppError> {
    match format {
        "xml" => parse(raw),
        "text" => parse_text(raw),
        "json" => crate::inventory_formats::json(raw),
        "tsv" => crate::inventory_formats::tsv(raw),
        _ => Err(bad()),
    }
}
