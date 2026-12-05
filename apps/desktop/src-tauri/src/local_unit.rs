//! Read-only inspection of an explicitly named service on the local system manager.
use arx_contracts::{AppError, ErrorCode};
use std::{
    io::Read,
    process::{Command, Stdio},
    sync::Mutex,
    time::{Duration, Instant},
};

const MAX_BYTES: u64 = 32 * 1024;
const PROPERTIES: &str = "--property=Id,LoadState,NoNewPrivileges,PrivateTmp,PrivateDevices,PrivateNetwork,ProtectSystem,ProtectHome,ProtectKernelTunables,ProtectKernelModules,ProtectKernelLogs,ProtectControlGroups,RestrictSUIDSGID,LockPersonality,MemoryDenyWriteExecute,RestrictRealtime,DynamicUser";
static WORKER: Mutex<()> = Mutex::new(());
fn invalid(message: &str) -> AppError {
    AppError::new(ErrorCode::InvalidInput, message)
}
fn internal(message: &str) -> AppError {
    AppError::new(ErrorCode::Internal, message)
}

pub fn collect(unit: &str, approved: bool) -> Result<String, AppError> {
    if !approved {
        return Err(invalid("Confirm inspection of a local service"));
    }
    let Some(stem) = unit.strip_suffix(".service") else {
        return Err(invalid("Use an exact .service unit name"));
    };
    if stem.is_empty()
        || unit.len() > 200
        || !stem.as_bytes()[0].is_ascii_alphanumeric()
        || stem.ends_with('@')
        || !stem
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || matches!(b, b'_' | b'-' | b'.' | b'@' | b':'))
    {
        return Err(invalid("Unsupported or ambiguous service name"));
    }
    let _guard = WORKER
        .try_lock()
        .map_err(|_| invalid("Local unit inspection already running"))?;
    if !cfg!(target_os = "linux") {
        return Err(invalid(
            "Linux with a running systemd system manager is required",
        ));
    }
    let mut child = Command::new("/usr/bin/systemctl")
        .args([
            "--system",
            "--no-pager",
            "--no-ask-password",
            PROPERTIES,
            "show",
            "--",
            unit,
        ])
        .env_clear()
        .env("LC_ALL", "C")
        .current_dir("/")
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::null())
        .spawn()
        .map_err(|_| internal("Cannot start /usr/bin/systemctl"))?;
    let Some(stdout) = child.stdout.take() else {
        let _ = child.kill();
        let _ = child.wait();
        return Err(internal("Unit inspection output unavailable"));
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
                break Err(internal("Local unit inspection timed out"));
            }
            Err(_) => {
                let _ = child.kill();
                let _ = child.wait();
                break Err(internal("Local unit inspection failed"));
            }
        }
    };
    let bytes = reader
        .join()
        .map_err(|_| internal("Unit inspection reader failed"))?
        .map_err(|_| internal("Cannot read unit properties"))?;
    if bytes.len() as u64 > MAX_BYTES {
        return Err(invalid("Unit properties exceed 32 KiB"));
    }
    if !status?.success() {
        return Err(invalid(
            "systemctl could not inspect the unit; verify the local system manager and canonical name",
        ));
    }
    String::from_utf8(bytes).map_err(|_| invalid("Unit properties are not UTF-8"))
}
