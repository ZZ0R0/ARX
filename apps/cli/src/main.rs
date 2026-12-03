#![forbid(unsafe_code)]

use std::process::ExitCode;

fn main() -> ExitCode {
    let args: Vec<String> = match std::env::args_os()
        .skip(1)
        .map(|arg| arg.into_string())
        .collect()
    {
        Ok(args) => args,
        Err(_) => {
            eprintln!("arx: arguments must be valid UTF-8");
            return ExitCode::from(2);
        }
    };
    let args: Vec<&str> = args.iter().map(String::as_str).collect();
    match args.as_slice() {
        [] | ["--version"] | ["-V"] => println!("ARX {}", arx_core::VERSION),
        ["--help"] | ["-h"] => println!(
            "Usage: arx [--version | doctor [--json] | runtime info [--json] | workspace list | workspace create NAME | workspace show ID | host add ID IP [LABEL] | import nmap ID FILE | import inventory ID FORMAT FILE | inventory export ID | inventory artifacts ID | graph show ID | knowledge builtin ID | knowledge import ID FORMAT FILE | knowledge search ID QUERY | evidence list ID | evidence export ID EVIDENCE_ID FILE | context show ID | backup create FILE | backup export ID FILE | backup audit | backup verify FILE | backup recover FILE DEST | report ID]"
        ),
        ["doctor"] => {
            let info = arx_core::diagnostics();
            println!("ARX {}", info.build.version);
            println!("Foundation schema: {}", info.schema_version);
            println!(
                "Platform: {}/{}",
                info.build.operating_system, info.build.architecture
            );
            println!("Foundation metadata available (not a system health check)");
        }
        ["doctor", "--json"] => match serde_json::to_string_pretty(&arx_core::diagnostics()) {
            Ok(json) => println!("{json}"),
            Err(error) => {
                eprintln!("arx: serialization failed: {error}");
                return ExitCode::FAILURE;
            }
        },
        ["runtime", "info"] | ["runtime", "info", "--json"] => {
            return runtime_info(args.len() == 3);
        }
        ["workspace", ..]
        | ["host", ..]
        | ["import", ..]
        | ["inventory", ..]
        | ["report", ..]
        | ["graph", ..]
        | ["knowledge", ..]
        | ["evidence", ..]
        | ["context", ..]
        | ["backup", ..] => return workbench(&args),
        _ => {
            eprintln!(
                "Usage: arx [--version | doctor [--json] | runtime info [--json] | workspace list | workspace create NAME | workspace show ID | host add ID IP [LABEL] | import nmap ID FILE | import inventory ID FORMAT FILE | inventory export ID | inventory artifacts ID | graph show ID | knowledge builtin ID | knowledge import ID FORMAT FILE | knowledge search ID QUERY | evidence list ID | evidence export ID EVIDENCE_ID FILE | context show ID | backup create FILE | backup export ID FILE | backup audit | backup verify FILE | backup recover FILE DEST | report ID]"
            );
            return ExitCode::from(2);
        }
    }
    ExitCode::SUCCESS
}

fn runtime_info(json: bool) -> ExitCode {
    let result = (|| {
        let runtime = arx_runtime::AppRuntime::open()?;
        runtime.init_logging()?;
        let info = runtime.diagnostics();
        if json {
            let value = serde_json::to_string_pretty(&info)
                .map_err(|_| std::io::Error::other("Unable to serialize runtime diagnostics"))?;
            println!("{value}");
        } else {
            println!("ARX {} runtime: {}", info.version, info.status);
            println!("Config source: {:?}", info.config_source);
            println!("Config: {}", info.paths.config_file);
            println!("Data: {}", info.paths.data_dir);
            println!("State: {}", info.paths.state_dir);
            println!("Cache: {}", info.paths.cache_dir);
            println!("Workspaces: {}", info.paths.workspaces_dir);
        }
        Ok::<(), Box<dyn std::error::Error>>(())
    })();
    match result {
        Ok(()) => ExitCode::SUCCESS,
        Err(error) => {
            eprintln!("arx: {error}");
            ExitCode::FAILURE
        }
    }
}

fn workbench(args: &[&str]) -> ExitCode {
    use std::{io::Read, path::Path};
    let run = || -> Result<(), Box<dyn std::error::Error>> {
        // Offline verification and recovery never open or modify the live database.
        match args {
            ["backup", "verify", file] => {
                println!(
                    "{}",
                    serde_json::to_string_pretty(&arx_storage::Store::verify_backup(Path::new(
                        file
                    ))?)?
                );
                return Ok(());
            }
            ["backup", "recover", file, destination] => {
                println!(
                    "{}",
                    serde_json::to_string_pretty(&arx_storage::Store::recover_backup(
                        Path::new(file),
                        Path::new(destination)
                    )?)?
                );
                return Ok(());
            }
            _ => {}
        }
        let runtime = arx_runtime::AppRuntime::open()?;
        runtime.init_logging()?;
        let store = arx_storage::Store::open(Path::new(&runtime.diagnostics().paths.data_dir))?;
        match args {
            ["backup", "create", file] => println!(
                "{}",
                serde_json::to_string_pretty(&store.export_backup(Path::new(file), None)?)?
            ),
            ["backup", "export", id, file] => println!(
                "{}",
                serde_json::to_string_pretty(
                    &store.export_backup(Path::new(file), Some(id.parse()?))?
                )?
            ),
            ["backup", "audit"] => {
                println!("{}", serde_json::to_string_pretty(&store.audit_backup()?)?)
            }
            ["workspace", "list"] => println!("{}", serde_json::to_string_pretty(&store.list()?)?),
            ["workspace", "create", name] => {
                println!("{}", serde_json::to_string_pretty(&store.create(name)?)?)
            }
            ["workspace", "show", id] => println!(
                "{}",
                serde_json::to_string_pretty(&store.snapshot(id.parse()?)?)?
            ),
            ["host", "add", id, ip] => println!(
                "{}",
                serde_json::to_string_pretty(&store.add_host(id.parse()?, ip, "", "")?)?
            ),
            ["host", "add", id, ip, label] => println!(
                "{}",
                serde_json::to_string_pretty(&store.add_host(id.parse()?, ip, label, "")?)?
            ),
            ["import", "nmap", id, file] => {
                let mut xml = String::new();
                std::fs::File::open(file)?
                    .take(8 * 1024 * 1024 + 1)
                    .read_to_string(&mut xml)?;
                println!(
                    "{}",
                    serde_json::to_string_pretty(&store.import_nmap(id.parse()?, &xml)?)?
                );
            }
            ["import", "inventory", id, format, file] => {
                let mut raw = String::new();
                std::fs::File::open(file)?
                    .take(8 * 1024 * 1024 + 1)
                    .read_to_string(&mut raw)?;
                println!(
                    "{}",
                    serde_json::to_string_pretty(&store.import_scan(id.parse()?, &raw, format)?)?
                );
            }
            ["inventory", "export", id] => println!(
                "{}",
                serde_json::to_string(&store.inventory_export(id.parse()?)?)?
            ),
            ["inventory", "artifacts", id] => println!(
                "{}",
                serde_json::to_string_pretty(&store.inventory_artifacts(id.parse()?, None)?)?
            ),
            ["graph", "show", id] => println!(
                "{}",
                serde_json::to_string_pretty(&store.graph_snapshot(id.parse()?)?)?
            ),
            ["knowledge", "builtin", id] => println!(
                "{}",
                serde_json::to_string_pretty(&store.install_reference_catalog(id.parse()?)?)?
            ),
            ["knowledge", "import", id, format, file] => {
                let mut raw = String::new();
                std::fs::File::open(file)?
                    .take(64 * 1024 * 1024 + 1)
                    .read_to_string(&mut raw)?;
                println!(
                    "{}",
                    serde_json::to_string_pretty(&store.import_knowledge(
                        id.parse()?,
                        &raw,
                        format
                    )?)?
                );
            }
            ["knowledge", "search", id, query] => println!(
                "{}",
                serde_json::to_string_pretty(&store.search_knowledge(id.parse()?, query, 0)?)?
            ),
            ["evidence", "list", id] => println!(
                "{}",
                serde_json::to_string_pretty(&store.evidence_list(id.parse()?)?)?
            ),
            ["evidence", "export", id, eid, file] => {
                use std::io::Write;
                let data = store.evidence_content(id.parse()?, eid.parse()?)?;
                let mut out = std::fs::OpenOptions::new()
                    .write(true)
                    .create_new(true)
                    .open(file)?;
                out.write_all(&data)?;
                out.sync_all()?;
            }
            ["context", "show", id] => println!(
                "{}",
                serde_json::to_string_pretty(&store.context_snapshot(id.parse()?)?)?
            ),
            ["report", id] => {
                let w = id.parse()?;
                print!(
                    "{}{}{}{}",
                    arx_storage::markdown(&store.snapshot(w)?),
                    arx_storage::graph_markdown(&store.graph_snapshot(w)?),
                    store.evidence_markdown(w)?,
                    store.context_markdown(w)?
                );
            }
            _ => return Err(std::io::Error::other("Invalid command; see arx --help").into()),
        }
        Ok(())
    };
    match run() {
        Ok(()) => ExitCode::SUCCESS,
        Err(e) => {
            eprintln!("arx: {e}");
            ExitCode::FAILURE
        }
    }
}
