#![forbid(unsafe_code)]

use arx_contracts::{AppDiagnostics, AppError, RuntimeDiagnostics};
use arx_runtime::AppRuntime;
use tauri::Manager;

struct RuntimeState(Result<AppRuntime, AppError>);

#[tauri::command]
fn app_diagnostics() -> AppDiagnostics {
    arx_core::diagnostics()
}

#[tauri::command]
fn runtime_diagnostics(
    state: tauri::State<'_, RuntimeState>,
) -> Result<RuntimeDiagnostics, AppError> {
    state
        .inner()
        .0
        .as_ref()
        .map(AppRuntime::diagnostics)
        .map_err(Clone::clone)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let runtime = AppRuntime::open().and_then(|runtime| {
                runtime.init_logging()?;
                Ok(runtime)
            });
            app.manage(RuntimeState(runtime));
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            app_diagnostics,
            runtime_diagnostics
        ])
        .run(tauri::generate_context!())
        .expect("error while running ARX desktop");
}
