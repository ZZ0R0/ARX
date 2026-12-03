//! Offline interchange adapters; no network activity or tool execution.
use super::{Result, invalid};
use crate::nmap::{MAX_XML, ScanHost, ScanService};
use serde::Deserialize;
use std::{
    collections::{BTreeMap, BTreeSet},
    net::IpAddr,
};

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Inventory {
    schema_version: u32,
    hosts: Vec<Host>,
}
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Host {
    address: IpAddr,
    services: Vec<Endpoint>,
}
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Endpoint {
    transport: String,
    port: u16,
    state: String,
    #[serde(default)]
    name: String,
    #[serde(default)]
    product: String,
    #[serde(default)]
    version: String,
}
fn check(raw: &str) -> Result<()> {
    if raw.is_empty() || raw.len() > MAX_XML || raw.contains('\0') {
        return Err(invalid(
            "Inventory must be nonempty UTF-8, at most 8 MiB, without NUL",
        ));
    }
    Ok(())
}
fn normalize(hosts: Vec<Host>) -> Result<Vec<ScanHost>> {
    if hosts.is_empty() || hosts.len() > 4096 {
        return Err(invalid("Expected 1–4096 inventory hosts"));
    }
    let mut addresses = BTreeSet::new();
    let mut total = 0usize;
    let mut result = Vec::new();
    for h in hosts {
        if !addresses.insert(h.address) {
            return Err(invalid("Duplicate inventory host"));
        }
        let mut endpoints = BTreeSet::new();
        let mut services = Vec::new();
        for e in h.services {
            total += 1;
            if total > 50_000
                || e.port == 0
                || !matches!(e.transport.as_str(), "tcp" | "udp" | "sctp")
                || !matches!(
                    e.state.as_str(),
                    "open"
                        | "closed"
                        | "filtered"
                        | "unfiltered"
                        | "open|filtered"
                        | "closed|filtered"
                        | "unknown"
                )
                || !endpoints.insert((e.transport.clone(), e.port))
                || [&e.name, &e.product, &e.version]
                    .iter()
                    .any(|s| s.len() > 512 || s.chars().any(char::is_control))
            {
                return Err(invalid(
                    "Invalid, duplicate or excessive inventory endpoints",
                ));
            }
            services.push(ScanService {
                transport: e.transport,
                port: e.port,
                state: e.state,
                name: e.name,
                product: e.product,
                version: e.version,
            });
        }
        result.push(ScanHost {
            addresses: vec![h.address],
            services,
        });
    }
    Ok(result)
}
pub(crate) fn json(raw: &str) -> Result<Vec<ScanHost>> {
    check(raw)?;
    let doc: Inventory =
        serde_json::from_str(raw).map_err(|_| invalid("Invalid ARX inventory JSON"))?;
    if doc.schema_version != 1 {
        return Err(invalid("Unsupported inventory schema version"));
    }
    normalize(doc.hosts)
}
pub(crate) fn tsv(raw: &str) -> Result<Vec<ScanHost>> {
    check(raw)?;
    let mut lines = raw.lines();
    if lines.next() != Some("address\ttransport\tport\tstate\tname\tproduct\tversion") {
        return Err(invalid("Expected the exact ARX TSV header"));
    }
    let mut hosts: BTreeMap<IpAddr, Vec<Endpoint>> = BTreeMap::new();
    for (i, line) in lines.enumerate() {
        if line.is_empty() {
            continue;
        }
        if i >= 50_000 {
            return Err(invalid("Too many inventory rows"));
        }
        let parts: Vec<_> = line.split('\t').collect();
        if parts.len() != 7 {
            return Err(invalid("Expected seven tab-separated inventory fields"));
        }
        let address: IpAddr = parts[0]
            .parse()
            .map_err(|_| invalid("Invalid literal IP address"))?;
        let port: u16 = parts[2]
            .parse()
            .map_err(|_| invalid("Invalid inventory port"))?;
        hosts.entry(address).or_default().push(Endpoint {
            transport: parts[1].into(),
            port,
            state: parts[3].into(),
            name: parts[4].into(),
            product: parts[5].into(),
            version: parts[6].into(),
        });
        if hosts.len() > 4096 {
            return Err(invalid("Too many inventory hosts"));
        }
    }
    normalize(
        hosts
            .into_iter()
            .map(|(address, services)| Host { address, services })
            .collect(),
    )
}
