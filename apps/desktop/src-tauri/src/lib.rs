#![forbid(unsafe_code)]

#[tauri::command]
fn app_diagnostics() -> arx_contracts::AppDiagnostics {
    arx_core::diagnostics()
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![app_diagnostics])
        .run(tauri::generate_context!())
        .expect("error while running ARX desktop");
}
