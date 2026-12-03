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
        ["--help"] | ["-h"] => println!("Usage: arx [--version | doctor [--json]]"),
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
        _ => {
            eprintln!("Usage: arx [--version | doctor [--json]]");
            return ExitCode::from(2);
        }
    }
    ExitCode::SUCCESS
}
