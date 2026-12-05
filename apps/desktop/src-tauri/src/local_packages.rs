//! Explicit read-only package inventory of the computer running ARX. No remote scope.
use arx_contracts::{AppError, ErrorCode};
use std::{
    io::Read,
    process::{Command, Stdio},
    sync::Mutex,
    time::{Duration, Instant},
};

const MAX_BYTES: u64 = 4 * 1024 * 1024;
static WORKER: Mutex<()> = Mutex::new(());
fn invalid(message: &str) -> AppError {
    AppError::new(ErrorCode::InvalidInput, message)
}
fn internal(message: &str) -> AppError {
    AppError::new(ErrorCode::Internal, message)
}

pub fn collect(approved: bool) -> Result<String, AppError> {
    if !approved {
        return Err(invalid("Confirm collection on the local ARX computer"));
    }
    let _guard = WORKER
        .try_lock()
        .map_err(|_| invalid("Local package inventory already running"))?;
    if !cfg!(target_os = "linux") {
        return Err(invalid("Debian-family Linux is required"));
    }
    let mut child = Command::new("/usr/bin/dpkg-query")
        .args([
            "--admindir=/var/lib/dpkg",
            "--show",
            "--showformat=${db:Status-Status}\\t${Package}\\t${Architecture}\\t${Version}\\n",
        ])
        .env_clear()
        .env("LC_ALL", "C")
        .current_dir("/")
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::null())
        .spawn()
        .map_err(|_| internal("Cannot start /usr/bin/dpkg-query"))?;
    let Some(stdout) = child.stdout.take() else {
        let _ = child.kill();
        let _ = child.wait();
        return Err(internal("Package inventory output unavailable"));
    };
    let reader = std::thread::spawn(move || {
        let mut bytes = Vec::new();
        stdout
            .take(MAX_BYTES + 1)
            .read_to_end(&mut bytes)
            .map(|_| bytes)
    });
    let deadline = Instant::now() + Duration::from_secs(8);
    let status = loop {
        match child.try_wait() {
            Ok(Some(status)) => break Ok(status),
            Ok(None) if Instant::now() < deadline => std::thread::sleep(Duration::from_millis(20)),
            Ok(None) => {
                let _ = child.kill();
                let _ = child.wait();
                break Err(internal("Local inventory timed out"));
            }
            Err(_) => {
                let _ = child.kill();
                let _ = child.wait();
                break Err(internal("Local inventory process failed"));
            }
        }
    };
    let bytes = reader
        .join()
        .map_err(|_| internal("Local inventory reader failed"))?
        .map_err(|_| internal("Cannot read local inventory"))?;
    if bytes.len() as u64 > MAX_BYTES {
        return Err(invalid("Local inventory exceeds 4 MiB"));
    }
    if !status?.success() {
        return Err(invalid("dpkg-query did not return a successful inventory"));
    }
    String::from_utf8(bytes).map_err(|_| invalid("Local inventory is not UTF-8"))
}
