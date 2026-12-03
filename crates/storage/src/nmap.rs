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
