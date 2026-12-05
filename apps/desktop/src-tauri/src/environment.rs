//! Read-only executable presence checks. Never launches executables or performs network I/O.
use std::path::Path;

fn executable(path: &Path) -> bool {
    let Ok(meta) = path.metadata() else {
        return false;
    };
    if !meta.is_file() {
        return false;
    }
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        meta.permissions().mode() & 0o111 != 0
    }
    #[cfg(not(unix))]
    {
        false
    }
}

pub fn inspect() -> serde_json::Value {
    let path = std::env::var_os("PATH").unwrap_or_default();
    let dirs: Vec<_> = std::env::split_paths(&path)
        .filter(|p| p.is_absolute())
        .take(256)
        .collect();
    let tools = [
        ("nmap", "Inventory import source"),
        ("openssl", "Certificate documentation"),
        ("curl", "HTTP documentation"),
        (
            "dig",
            "Single approved DNS SOA diagnostic (fixed system path)",
        ),
        ("msfconsole", "External framework documentation only"),
        ("wireshark", "External packet analysis reference"),
        ("tshark", "External packet analysis reference"),
        ("jq", "JSON transformation"),
        ("git", "Source maintenance"),
        ("cargo", "Source build"),
        ("node", "Source build"),
        ("npm", "Source build"),
        ("pkg-config", "Native build"),
        ("dpkg-deb", "Debian distribution"),
        (
            "dpkg-query",
            "Read-only local package inventory (fixed system path)",
        ),
        (
            "systemctl",
            "Read-only local unit policy properties (fixed system path)",
        ),
    ];
    let rows: Vec<_> = tools
        .into_iter()
        .map(|(name, purpose)| {
            let present = dirs.iter().any(|dir| executable(&dir.join(name)));
            serde_json::json!({"name":name,"purpose":purpose,"present":present})
        })
        .collect();
    serde_json::json!({"schema_version":1,"platform":std::env::consts::OS,"architecture":std::env::consts::ARCH,"tools":rows})
}
