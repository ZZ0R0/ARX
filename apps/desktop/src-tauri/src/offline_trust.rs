//! Explicit offline trust review against caller-approved public CA material.
use arx_contracts::{AppError, ErrorCode};
use serde_json::{Value, json};
use std::{io::Read, net::IpAddr, sync::Mutex};
static WORKER: Mutex<()> = Mutex::new(());
fn invalid(s: &str) -> AppError {
    AppError::new(ErrorCode::InvalidInput, s)
}
fn internal(s: &str) -> AppError {
    AppError::new(ErrorCode::Internal, s)
}

fn public_bundle(raw: &str, max_bytes: usize, max_blocks: usize) -> Result<(), AppError> {
    if raw.len() > max_bytes || !raw.is_ascii() {
        return Err(invalid(
            "Public certificate bundle size or encoding is invalid",
        ));
    }
    let mut inside = false;
    let mut blocks = 0usize;
    let mut body = 0usize;
    for line in raw.lines() {
        if inside {
            if line == "-----END CERTIFICATE-----" {
                if body == 0 {
                    return Err(invalid("Empty certificate block"));
                }
                inside = false;
                blocks += 1;
                if blocks > max_blocks {
                    return Err(invalid("Too many certificate blocks"));
                }
            } else {
                if line.is_empty()
                    || line.len() > 4096
                    || !line
                        .bytes()
                        .all(|b| b.is_ascii_alphanumeric() || matches!(b, b'+' | b'/' | b'='))
                {
                    return Err(invalid("Unexpected certificate body"));
                }
                body += line.len();
            }
        } else if line == "-----BEGIN CERTIFICATE-----" {
            inside = true;
            body = 0;
        } else if !line.trim().is_empty() {
            return Err(invalid("Only public CERTIFICATE PEM blocks are accepted"));
        }
    }
    if inside || blocks == 0 {
        return Err(invalid("Incomplete or empty certificate bundle"));
    }
    Ok(())
}
fn identity_flag(identity: &str) -> Result<&'static str, AppError> {
    if identity.parse::<IpAddr>().is_ok() {
        return Ok("-verify_ip");
    }
    if identity.is_empty()
        || identity.len() > 253
        || !identity.is_ascii()
        || !identity.split('.').all(|label| {
            !label.is_empty()
                && label.len() <= 63
                && label.as_bytes()[0].is_ascii_alphanumeric()
                && label.as_bytes()[label.len() - 1].is_ascii_alphanumeric()
                && label
                    .bytes()
                    .all(|b| b.is_ascii_alphanumeric() || b == b'-')
        })
        || !identity.bytes().any(|b| b.is_ascii_alphabetic())
    {
        return Err(invalid(
            "Provide a literal DNS name (ASCII/Punycode) or IP address",
        ));
    }
    Ok("-verify_hostname")
}
#[cfg(target_os = "linux")]
fn run(
    leaf: &str,
    roots: &str,
    intermediates: &str,
    identity: &str,
    flag: &str,
    at: i64,
) -> Result<Value, AppError> {
    use std::{
        fs,
        io::Write,
        os::unix::fs::{DirBuilderExt, OpenOptionsExt},
        path::PathBuf,
        process::{Command, Stdio},
        time::{Duration, Instant},
    };
    struct PrivateDir(PathBuf);
    impl Drop for PrivateDir {
        fn drop(&mut self) {
            let _ = fs::remove_dir_all(&self.0);
        }
    }
    let mut random = [0u8; 16];
    fs::File::open("/dev/urandom")
        .and_then(|mut f| f.read_exact(&mut random))
        .map_err(|_| internal("Cannot allocate private certificate workspace"))?;
    let suffix: String = random
        .iter()
        .map(|b| format!("{b:02x}"))
        .collect::<Vec<_>>()
        .join("");
    let path = PathBuf::from("/tmp").join(format!("arx-trust-{suffix}"));
    fs::DirBuilder::new()
        .mode(0o700)
        .create(&path)
        .map_err(|_| internal("Cannot create private certificate workspace"))?;
    let dir = PrivateDir(path);
    let write = |name: &str, data: &str| -> Result<(), AppError> {
        fs::OpenOptions::new()
            .write(true)
            .create_new(true)
            .mode(0o600)
            .open(dir.0.join(name))
            .and_then(|mut f| f.write_all(data.as_bytes()))
            .map_err(|_| internal("Cannot write private certificate material"))
    };
    write("leaf.pem", leaf)?;
    write("roots.pem", roots)?;
    if !intermediates.trim().is_empty() {
        write("intermediates.pem", intermediates)?;
    }
    let mut command = Command::new("/usr/bin/openssl");
    command
        .args([
            "verify",
            "-no-CAfile",
            "-no-CApath",
            "-no-CAstore",
            "-trusted",
            "roots.pem",
            "-purpose",
            "sslserver",
            "-verify_depth",
            "12",
            "-auth_level",
            "2",
            "-attime",
        ])
        .arg(at.to_string())
        .args([flag, identity]);
    if !intermediates.trim().is_empty() {
        command.args(["-untrusted", "intermediates.pem"]);
    }
    let mut child = command
        .arg("leaf.pem")
        .env_clear()
        .env("LC_ALL", "C")
        .env("OPENSSL_CONF", "/dev/null")
        .current_dir(&dir.0)
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn()
        .map_err(|_| internal("Cannot start /usr/bin/openssl"))?;
    let (Some(out), Some(err)) = (child.stdout.take(), child.stderr.take()) else {
        let _ = child.kill();
        let _ = child.wait();
        return Err(internal("Certificate verification output unavailable"));
    };
    fn capture<R: Read>(r: R) -> std::io::Result<Vec<u8>> {
        let mut buf = Vec::new();
        r.take(16385).read_to_end(&mut buf)?;
        Ok(buf)
    }
    let output = std::thread::spawn(move || capture(out));
    let errors = std::thread::spawn(move || capture(err));
    let deadline = Instant::now() + Duration::from_secs(8);
    let status = loop {
        match child.try_wait() {
            Ok(Some(s)) => break Ok(s),
            Ok(None) if Instant::now() < deadline => std::thread::sleep(Duration::from_millis(20)),
            Ok(None) => {
                let _ = child.kill();
                let _ = child.wait();
                break Err(internal("Trust verification timed out"));
            }
            Err(_) => {
                let _ = child.kill();
                let _ = child.wait();
                break Err(internal("Trust verification process failed"));
            }
        }
    };
    let out = output
        .join()
        .map_err(|_| internal("Verification output worker failed"))?
        .map_err(|_| internal("Verification output read failed"))?;
    let err = errors
        .join()
        .map_err(|_| internal("Verification error worker failed"))?
        .map_err(|_| internal("Verification error read failed"))?;
    let status = status?;
    if out.len() > 16384 || err.len() > 16384 {
        return Err(internal("Verification output exceeded the limit"));
    }
    let stdout = String::from_utf8_lossy(&out);
    let stderr = String::from_utf8_lossy(&err);
    // OpenSSL verify returns 2 on chain verification errors. Other exits are
    // operational errors, not evidence that a certificate failed validation.
    let verdict = match status.code() {
        Some(0) if stdout.trim() == "leaf.pem: OK" => "verified",
        Some(2) if stderr.contains("verification failed") => "not-verified",
        _ => "indeterminate",
    };
    Ok(
        json!({"schema_version":1,"verdict":verdict,"exit_code":status.code(),"stdout":stdout,"stderr":stderr,"identity":identity,"epoch_seconds":at,"policy":"sslserver/auth_level=2/explicit-anchors"}),
    )
}
pub fn verify(
    leaf: String,
    roots: String,
    intermediates: String,
    identity: String,
    epoch_seconds: i64,
    approved: bool,
) -> Result<Value, AppError> {
    let _guard = WORKER
        .try_lock()
        .map_err(|_| invalid("Another trust review is running"))?;
    if !approved || !(0..=4102444800).contains(&epoch_seconds) {
        return Err(invalid(
            "Confirm approved anchors and a UTC review time between 1970 and 2100",
        ));
    }
    public_bundle(&leaf, 16384, 1)?;
    public_bundle(&roots, 262144, 64)?;
    if !intermediates.trim().is_empty() {
        public_bundle(&intermediates, 131072, 16)?;
    } else if intermediates.len() > 131072 {
        return Err(invalid("Intermediate bundle too large"));
    }
    let flag = identity_flag(&identity)?;
    #[cfg(target_os = "linux")]
    {
        run(
            &leaf,
            &roots,
            &intermediates,
            &identity,
            flag,
            epoch_seconds,
        )
    }
    #[cfg(not(target_os = "linux"))]
    {
        let _ = flag;
        Err(internal("Offline trust review currently requires Linux"))
    }
}
