//! One explicitly requested, offline diagnostic with a fixed executable and argument list.
use arx_contracts::{AppError, ErrorCode};
use std::{
    io::{Read, Write},
    process::{Command, Stdio},
    sync::Mutex,
    time::{Duration, Instant},
};
static WORKER: Mutex<()> = Mutex::new(());
fn invalid(message: &str) -> AppError {
    AppError::new(ErrorCode::InvalidInput, message)
}
fn internal(message: &str) -> AppError {
    AppError::new(ErrorCode::Internal, message)
}
pub fn inspect(pem: String) -> Result<String, AppError> {
    let _guard = WORKER
        .try_lock()
        .map_err(|_| invalid("Another certificate inspection is running"))?;
    if pem.len() > 16384 || !pem.is_ascii() || pem.contains('\0') {
        return Err(invalid("Provide one public PEM certificate up to 16 KiB"));
    }
    let mut lines = pem.trim().lines();
    if lines.next() != Some("-----BEGIN CERTIFICATE-----") {
        return Err(invalid(
            "Expected a public CERTIFICATE PEM block, not a key",
        ));
    }
    let mut body = 0usize;
    let mut ended = false;
    for line in lines {
        if ended {
            return Err(invalid("Only one PEM block is accepted"));
        }
        if line == "-----END CERTIFICATE-----" {
            ended = true;
            continue;
        }
        if line.is_empty()
            || !line
                .bytes()
                .all(|b| b.is_ascii_alphanumeric() || b == b'+' || b == b'/' || b == b'=')
        {
            return Err(invalid("Unexpected PEM content"));
        }
        body += line.len();
    }
    if !ended || body == 0 {
        return Err(invalid("Incomplete public certificate"));
    }
    // Do not search PATH, accept arguments, use a shell, or contact a remote endpoint.
    let mut child = Command::new("/usr/bin/openssl")
        .args([
            "x509",
            "-inform",
            "PEM",
            "-noout",
            "-dates",
            "-fingerprint",
            "-sha256",
        ])
        .env_clear()
        .env("LC_ALL", "C")
        .env("OPENSSL_CONF", "/dev/null")
        .current_dir("/")
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::null())
        .spawn()
        .map_err(|_| internal("Cannot start /usr/bin/openssl"))?;
    let Some(mut input) = child.stdin.take() else {
        let _ = child.kill();
        let _ = child.wait();
        return Err(internal("Certificate input unavailable"));
    };
    let writer = std::thread::spawn(move || input.write_all(pem.as_bytes()));
    let deadline = Instant::now() + Duration::from_secs(5);
    let status = loop {
        match child.try_wait() {
            Ok(Some(status)) => break Ok(status),
            Ok(None) if Instant::now() < deadline => std::thread::sleep(Duration::from_millis(20)),
            Ok(None) => {
                let _ = child.kill();
                let _ = child.wait();
                break Err(internal("Certificate inspection timed out"));
            }
            Err(_) => {
                let _ = child.kill();
                let _ = child.wait();
                break Err(internal("Certificate process failed"));
            }
        }
    };
    let _ = writer.join();
    if !status?.success() {
        return Err(invalid("OpenSSL rejected the certificate"));
    }
    let mut output = String::new();
    child
        .stdout
        .take()
        .ok_or_else(|| internal("Certificate output unavailable"))?
        .take(8193)
        .read_to_string(&mut output)
        .map_err(|_| internal("Invalid certificate output"))?;
    if output.len() > 8192 || output.is_empty() {
        return Err(internal("Unexpected certificate output size"));
    }
    Ok(output)
}
