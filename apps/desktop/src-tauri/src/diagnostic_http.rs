//! One user-approved HTTP HEAD request; no discovery, authentication or shell.
use arx_contracts::{AppError, ErrorCode, HostId, WorkspaceId};
use arx_storage::Store;
use std::{
    io::Read,
    net::IpAddr,
    process::{Command, Stdio},
    sync::Mutex,
    time::{Duration, Instant},
};

const MAX_HEADERS: u64 = 65_536;
static WORKER: Mutex<()> = Mutex::new(());
fn invalid(message: &str) -> AppError {
    AppError::new(ErrorCode::InvalidInput, message)
}
fn internal(message: &str) -> AppError {
    AppError::new(ErrorCode::Internal, message)
}
fn scheme(name: &str) -> Option<&'static str> {
    match name.trim().to_ascii_lowercase().as_str() {
        "http" | "http-alt" | "http-proxy" => Some("http"),
        "https" | "https-alt" | "ssl/http" => Some("https"),
        _ => None,
    }
}

/// Resolve the exact recorded service from storage, not a command/URL supplied by the UI.
pub fn collect(
    storage: Store,
    workspace: WorkspaceId,
    host: HostId,
    port: u16,
    expected_event: i64,
    expected_address: String,
    expected_scheme: String,
    authorized: bool,
) -> Result<String, AppError> {
    if !authorized || port == 0 {
        return Err(invalid(
            "Confirm authorization for the selected HTTP endpoint",
        ));
    }
    let _guard = WORKER
        .try_lock()
        .map_err(|_| invalid("Another HTTP diagnostic is running"))?;
    let snap = storage.snapshot(workspace)?;
    if snap.workspace.name.starts_with("DEMO · ") {
        return Err(invalid(
            "Network diagnostics are disabled in synthetic demonstrations",
        ));
    }
    if snap.events.first().map_or(0, |e| e.id) != expected_event {
        return Err(invalid(
            "Assessment changed; reopen the selected diagnostic",
        ));
    }
    let h = snap
        .hosts
        .iter()
        .find(|h| h.id == host)
        .ok_or_else(|| invalid("Machine not registered in assessment"))?;
    let s = snap
        .services
        .iter()
        .find(|s| s.host_id == host && s.transport == "tcp" && s.port == port && s.state == "open")
        .ok_or_else(|| invalid("Expected a recorded open TCP service"))?;
    let protocol =
        scheme(&s.name).ok_or_else(|| invalid("Expected an explicit HTTP or HTTPS service"))?;
    if h.address != expected_address || protocol != expected_scheme {
        return Err(invalid("Selected endpoint changed"));
    }
    let ip: IpAddr = h
        .address
        .parse()
        .map_err(|_| invalid("Expected a recorded literal IP address"))?;
    if ip.is_unspecified() || ip.is_multicast() || matches!(ip, IpAddr::V4(v) if v.is_broadcast()) {
        return Err(invalid("Expected a unicast endpoint"));
    }
    let authority = match ip {
        IpAddr::V4(v) => format!("{v}:{port}"),
        IpAddr::V6(v) => format!("[{v}]:{port}"),
    };
    let url = format!("{protocol}://{authority}/");
    // Fixed executable and argv, no config files, proxy, redirects, cookies, credentials,
    // retries, custom paths, headers, TLS bypass, or remote shell.
    let mut child = Command::new("/usr/bin/curl")
        .args([
            "--disable",
            "--noproxy",
            "*",
            "--globoff",
            "--silent",
            "--head",
            "--http1.1",
            "--connect-timeout",
            "3",
            "--max-time",
            "8",
            "--proto",
            "=http,https",
            "--max-redirs",
            "0",
            "--",
            &url,
        ])
        .env_clear()
        .env("LC_ALL", "C")
        .current_dir("/")
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::null())
        .spawn()
        .map_err(|_| internal("Cannot start /usr/bin/curl"))?;
    let Some(stdout) = child.stdout.take() else {
        let _ = child.kill();
        let _ = child.wait();
        return Err(internal("HTTP diagnostic output unavailable"));
    };
    // Drain in parallel: waiting first can deadlock on a full pipe. The reader stops at the limit.
    let reader = std::thread::spawn(move || {
        let mut bytes = Vec::new();
        stdout
            .take(MAX_HEADERS + 1)
            .read_to_end(&mut bytes)
            .map(|_| bytes)
    });
    let deadline = Instant::now() + Duration::from_secs(10);
    let status = loop {
        match child.try_wait() {
            Ok(Some(s)) => break Ok(s),
            Ok(None) if Instant::now() < deadline => std::thread::sleep(Duration::from_millis(20)),
            Ok(None) => {
                let _ = child.kill();
                let _ = child.wait();
                break Err(internal("HTTP diagnostic timed out"));
            }
            Err(_) => {
                let _ = child.kill();
                let _ = child.wait();
                break Err(internal("HTTP diagnostic process failed"));
            }
        }
    };
    let bytes = reader
        .join()
        .map_err(|_| internal("HTTP diagnostic reader failed"))?
        .map_err(|_| internal("Cannot read HTTP diagnostic"))?;
    if bytes.len() as u64 > MAX_HEADERS {
        return Err(invalid("HTTP diagnostic response exceeds 64 KiB"));
    }
    if !status?.success() {
        return Err(invalid(
            "HTTP diagnostic failed; check connectivity and normal TLS trust. No certificate bypass is used.",
        ));
    }
    let raw =
        String::from_utf8(bytes).map_err(|_| invalid("HTTP header encoding is unsupported"))?;
    let sanitized = redact(&raw)?;
    let after = storage.snapshot(workspace)?;
    if after.events.first().map_or(0, |e| e.id) != expected_event {
        return Err(invalid(
            "Assessment changed during collection; discard this result and review again",
        ));
    }
    Ok(sanitized)
}

/// Retain only fields understood by the metadata adapter. No cookie, authorization,
/// arbitrary header value, body, server banner, or untrusted reason phrase is returned.
fn redact(raw: &str) -> Result<String, AppError> {
    if raw.contains('\0') {
        return Err(invalid("Invalid HTTP diagnostic output"));
    }
    let mut lines = raw.lines();
    let first = lines
        .next()
        .ok_or_else(|| invalid("Missing HTTP response"))?;
    let mut words = first.split_whitespace();
    let version = words.next().unwrap_or("");
    let status = words.next().unwrap_or("");
    if !matches!(version, "HTTP/1.0" | "HTTP/1.1")
        || status.len() != 3
        || !status.bytes().all(|b| b.is_ascii_digit())
        || !(b'1'..=b'5').contains(&status.as_bytes()[0])
    {
        return Err(invalid("Expected a single HTTP/1.x response"));
    }
    let mut out = format!("{version} {status}\n");
    let mut ended = false;
    for line in lines {
        if line.is_empty() {
            ended = true;
            continue;
        }
        if ended
            || line.len() > 8192
            || line.starts_with(' ')
            || line.starts_with('\t')
            || line.chars().any(|c| c.is_control() && c != '\t')
        {
            return Err(invalid("Unsupported multiple header blocks or body"));
        }
        let (name, value) = line
            .split_once(':')
            .ok_or_else(|| invalid("Malformed HTTP response header"))?;
        let key = name.to_ascii_lowercase();
        match key.as_str() {
            "strict-transport-security"
            | "content-security-policy"
            | "x-content-type-options"
            | "referrer-policy"
            | "cache-control" => out.push_str(&format!("{key}: present\n")),
            "content-type" => {
                let media = value.split(';').next().unwrap_or("").trim();
                // Only media type tokens, never parameters or arbitrary text.
                let token = |s: &str| {
                    !s.is_empty()
                        && s.len() <= 64
                        && s.bytes()
                            .all(|b| b.is_ascii_alphanumeric() || b"!#$&^_.+-".contains(&b))
                };
                let valid = media
                    .split_once('/')
                    .is_some_and(|(a, b)| token(a) && token(b));
                out.push_str(&format!(
                    "content-type: {}\n",
                    if valid { media } else { "unsupported" }
                ));
            }
            "content-length" => {
                let v = value.trim();
                out.push_str(&format!(
                    "content-length: {}\n",
                    if !v.is_empty() && v.len() <= 15 && v.bytes().all(|b| b.is_ascii_digit()) {
                        v
                    } else {
                        "unsupported"
                    }
                ));
            }
            _ => {}
        }
    }
    if !ended {
        return Err(invalid("Incomplete HTTP header block"));
    }
    out.push('\n');
    Ok(out)
}
