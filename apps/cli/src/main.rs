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
        ["--help"] | ["-h"] => {
            println!("Usage: arx [--version | doctor [--json] | runtime info [--json]]")
        }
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
        _ => {
            eprintln!("Usage: arx [--version | doctor [--json] | runtime info [--json]]");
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
