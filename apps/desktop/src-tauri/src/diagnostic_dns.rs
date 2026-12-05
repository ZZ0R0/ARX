//! One explicitly approved SOA diagnostic on an already recorded DNS service.
use arx_contracts::{AppError, ErrorCode, HostId, WorkspaceId};
use arx_storage::Store;
use std::{
    collections::BTreeSet,
    io::Read,
    net::IpAddr,
    process::{Command, Stdio},
    sync::Mutex,
    time::{Duration, Instant},
};
static WORKER: Mutex<()> = Mutex::new(());
const MAX_BYTES: u64 = 8192;
fn invalid(s: &str) -> AppError {
    AppError::new(ErrorCode::InvalidInput, s)
}
fn internal(s: &str) -> AppError {
    AppError::new(ErrorCode::Internal, s)
}
fn valid_domain(s: &str) -> bool {
    !s.is_empty()
        && s.len() <= 253
        && s.split('.').all(|l| {
            !l.is_empty()
                && l.len() <= 63
                && l.as_bytes()[0].is_ascii_alphanumeric()
                && l.as_bytes()[l.len() - 1].is_ascii_alphanumeric()
                && l.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-')
        })
}
fn absolute(s: &str) -> bool {
    s == "." || s.strip_suffix('.').is_some_and(valid_domain)
}
fn uint(s: &str) -> bool {
    !s.is_empty()
        && s.len() <= 10
        && s.bytes().all(|b| b.is_ascii_digit())
        && s.parse::<u32>().is_ok()
}

pub fn collect(
    storage: Store,
    workspace: WorkspaceId,
    host: HostId,
    port: u16,
    transport: String,
    expected_event: i64,
    expected_address: String,
    expected_domain: String,
    authorized: bool,
) -> Result<String, AppError> {
    if !authorized || port == 0 || !matches!(transport.as_str(), "tcp" | "udp") {
        return Err(invalid(
            "Confirm the recorded DNS endpoint and diagnostic scope",
        ));
    }
    let _guard = WORKER
        .try_lock()
        .map_err(|_| invalid("A DNS diagnostic is already running"))?;
    let a = storage.assessment_snapshot(workspace)?;
    let s = &a.inventory;
    if s.workspace.name.starts_with("DEMO · ")
        || s.events.first().map_or(0, |e| e.id) != expected_event
    {
        return Err(invalid(
            "Synthetic or changed assessment; reopen the diagnostic",
        ));
    }
    let h = s
        .hosts
        .iter()
        .find(|h| h.id == host)
        .ok_or_else(|| invalid("Machine is not registered"))?;
    if h.address != expected_address {
        return Err(invalid("Endpoint changed"));
    }
    let ip: IpAddr = h
        .address
        .parse()
        .map_err(|_| invalid("Expected literal IP address"))?;
    if ip.is_unspecified() || ip.is_multicast() || matches!(ip, IpAddr::V4(v) if v.is_broadcast()) {
        return Err(invalid("Expected unicast endpoint"));
    }
    if !s.services.iter().any(|v| {
        v.host_id == host
            && v.port == port
            && v.transport == transport
            && v.state == "open"
            && matches!(
                v.name.trim().to_ascii_lowercase().as_str(),
                "domain" | "dns"
            )
    }) {
        return Err(invalid("Expected a recorded open DNS service"));
    }
    let endpoint = format!("{transport}:{port}");
    let names: BTreeSet<String> = a
        .graph
        .entities
        .iter()
        .filter(|e| {
            !e.archived
                && e.data.host_id.as_ref() == Some(&host)
                && e.data.kind == "domain"
                && matches!(e.data.confidence.as_str(), "observed" | "confirmed")
                && e.data
                    .endpoint
                    .as_deref()
                    .map_or(true, |v| v == endpoint.as_str())
        })
        .map(|e| {
            e.data
                .label
                .strip_suffix('.')
                .unwrap_or(&e.data.label)
                .to_ascii_lowercase()
        })
        .collect();
    if names.len() != 1 || !valid_domain(&expected_domain) || !names.contains(&expected_domain) {
        return Err(invalid(
            "Require exactly one valid, recorded domain in this endpoint context",
        ));
    }
    let query = format!("{expected_domain}.");
    let mode = if transport == "tcp" { "+tcp" } else { "+notcp" };
    let mut child = Command::new("/usr/bin/dig")
        .args([
            "-r",
            &format!("@{ip}"),
            "-p",
            &port.to_string(),
            "-q",
            &query,
            "-t",
            "SOA",
            "-c",
            "IN",
            mode,
            "+ignore",
            "+norecurse",
            "+nosearch",
            "+noedns",
            "+nocookie",
            "+time=2",
            "+tries=1",
            "+noall",
            "+comments",
            "+answer",
        ])
        .env_clear()
        .env("LC_ALL", "C")
        .current_dir("/")
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::null())
        .spawn()
        .map_err(|_| internal("Cannot start /usr/bin/dig"))?;
    let Some(stdout) = child.stdout.take() else {
        let _ = child.kill();
        let _ = child.wait();
        return Err(internal("DNS output unavailable"));
    };
    let reader = std::thread::spawn(move || {
        let mut b = Vec::new();
        stdout.take(MAX_BYTES + 1).read_to_end(&mut b).map(|_| b)
    });
    let deadline = Instant::now() + Duration::from_secs(5);
    let status = loop {
        match child.try_wait() {
            Ok(Some(v)) => break Ok(v),
            Ok(None) if Instant::now() < deadline => std::thread::sleep(Duration::from_millis(20)),
            Ok(None) => {
                let _ = child.kill();
                let _ = child.wait();
                break Err(internal("DNS diagnostic timed out"));
            }
            Err(_) => {
                let _ = child.kill();
                let _ = child.wait();
                break Err(internal("DNS diagnostic process failed"));
            }
        }
    };
    let bytes = reader
        .join()
        .map_err(|_| internal("DNS reader failed"))?
        .map_err(|_| internal("Cannot read DNS response"))?;
    if bytes.len() as u64 > MAX_BYTES || !status?.success() {
        return Err(invalid(
            "DNS diagnostic failed or exceeded its output bound",
        ));
    }
    let raw = String::from_utf8(bytes).map_err(|_| invalid("DNS output encoding unsupported"))?;
    let result = review_response(&raw, &query)?;
    if storage
        .snapshot(workspace)?
        .events
        .first()
        .map_or(0, |e| e.id)
        != expected_event
    {
        return Err(invalid(
            "Assessment changed during DNS collection; discard and review again",
        ));
    }
    Ok(result)
}

/// Restrict the returned excerpt to a single non-truncated, matching SOA answer.
fn review_response(raw: &str, query: &str) -> Result<String, AppError> {
    if raw.contains('\0') {
        return Err(invalid("Invalid DNS response"));
    }
    let lines: Vec<&str> = raw.lines().collect();
    let headers: Vec<_> = lines
        .iter()
        .copied()
        .filter(|l| l.starts_with(";; ->>HEADER<<-"))
        .collect();
    let flags: Vec<_> = lines
        .iter()
        .copied()
        .filter(|l| l.starts_with(";; flags:"))
        .collect();
    let sections: Vec<_> = lines
        .iter()
        .enumerate()
        .filter(|(_, l)| **l == ";; ANSWER SECTION:")
        .map(|(i, _)| i)
        .collect();
    if headers.len() != 1
        || flags.len() != 1
        || sections.len() != 1
        || !headers[0].contains("opcode: QUERY, status: NOERROR,")
    {
        return Err(invalid("Expected a single successful DNS response"));
    }
    let (bits, counts) = flags[0]
        .strip_prefix(";; flags: ")
        .and_then(|v| v.split_once(';'))
        .ok_or_else(|| invalid("Invalid DNS flags"))?;
    let bitset: BTreeSet<_> = bits.split_ascii_whitespace().collect();
    if !bitset.contains("qr")
        || bitset.contains("tc")
        || bitset.contains("rd")
        || bitset
            .iter()
            .any(|b| !matches!(*b, "qr" | "aa" | "ra" | "ad" | "cd"))
    {
        return Err(invalid("Expected a complete non-recursive DNS answer"));
    }
    let c: Vec<_> = counts.trim().split(", ").collect();
    if c.len() != 4
        || c[0] != "QUERY: 1"
        || c[1] != "ANSWER: 1"
        || !c[2].strip_prefix("AUTHORITY: ").is_some_and(uint)
        || !c[3].strip_prefix("ADDITIONAL: ").is_some_and(uint)
    {
        return Err(invalid("Expected exactly one DNS answer"));
    }
    let records: Vec<_> = lines[sections[0] + 1..]
        .iter()
        .copied()
        .take_while(|l| !l.trim().is_empty() && !l.starts_with(";;"))
        .collect();
    if records.len() != 1 {
        return Err(invalid("Expected a single SOA record"));
    }
    let p: Vec<_> = records[0].split_ascii_whitespace().collect();
    if p.len() != 11
        || !p[0].eq_ignore_ascii_case(query)
        || !uint(p[1])
        || p[2] != "IN"
        || p[3] != "SOA"
        || !absolute(p[4])
        || !absolute(p[5])
        || !p[6..].iter().all(|v| uint(v))
    {
        return Err(invalid(
            "SOA answer does not match the recorded domain or supported format",
        ));
    }
    let out_flags = bits.split_ascii_whitespace().collect::<Vec<_>>().join(" ");
    Ok(format!(
        ";; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: omitted\n;; flags: {out_flags}; {}\n\n;; ANSWER SECTION:\n{}\n",
        counts.trim(),
        p.join(" ")
    ))
}
