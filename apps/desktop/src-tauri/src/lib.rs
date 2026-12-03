#![forbid(unsafe_code)]

use arx_contracts::{AppDiagnostics, AppError, RuntimeDiagnostics};
use arx_contracts::{
    Host, HostId, ImportSummary, Service, Workspace, WorkspaceId, WorkspaceSnapshot,
};
use arx_runtime::AppRuntime;
use arx_storage::Store;
use std::path::Path;
use tauri::Manager;

struct RuntimeState(Result<AppRuntime, AppError>);
struct StoreState(Result<Store, AppError>);
fn store(state: &StoreState) -> Result<&Store, AppError> {
    state.0.as_ref().map_err(Clone::clone)
}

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

#[tauri::command]
async fn list_workspaces(state: tauri::State<'_, StoreState>) -> Result<Vec<Workspace>, AppError> {
    store(&state)?.list()
}
#[tauri::command]
async fn create_workspace(
    state: tauri::State<'_, StoreState>,
    name: String,
) -> Result<Workspace, AppError> {
    store(&state)?.create(&name)
}
#[tauri::command]
async fn workspace_snapshot(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
) -> Result<WorkspaceSnapshot, AppError> {
    store(&state)?.snapshot(workspace_id)
}
#[tauri::command]
async fn add_host(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    address: String,
    label: String,
    os: String,
) -> Result<Host, AppError> {
    store(&state)?.add_host(workspace_id, &address, &label, &os)
}
#[tauri::command]
async fn update_host(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    host_id: HostId,
    label: String,
    os: String,
) -> Result<(), AppError> {
    store(&state)?.update_host(workspace_id, host_id, &label, &os)
}
#[tauri::command]
async fn add_service(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    service: Service,
) -> Result<(), AppError> {
    store(&state)?.add_service(workspace_id, service)
}
#[tauri::command]
async fn add_observation(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    host_id: HostId,
    text: String,
) -> Result<(), AppError> {
    store(&state)?.observe(workspace_id, host_id, &text)
}
#[tauri::command]
async fn add_finding(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    host_id: HostId,
    title: String,
    severity: String,
    evidence: String,
    remediation: String,
) -> Result<(), AppError> {
    store(&state)?.finding(
        workspace_id,
        host_id,
        &title,
        &severity,
        &evidence,
        &remediation,
    )
}
#[tauri::command]
async fn import_nmap(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    xml: String,
) -> Result<ImportSummary, AppError> {
    store(&state)?.import_nmap(workspace_id, &xml)
}
#[tauri::command]
async fn report_markdown(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
) -> Result<String, AppError> {
    Ok(arx_storage::markdown(
        &store(&state)?.snapshot(workspace_id)?,
    ))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let runtime = AppRuntime::open().and_then(|runtime| {
                runtime.init_logging()?;
                Ok(runtime)
            });
            let storage = runtime
                .as_ref()
                .map_err(Clone::clone)
                .and_then(|r| Store::open(Path::new(&r.diagnostics().paths.data_dir)));
            app.manage(StoreState(storage));
            app.manage(RuntimeState(runtime));
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            app_diagnostics,
            runtime_diagnostics,
            list_workspaces,
            create_workspace,
            workspace_snapshot,
            add_host,
            update_host,
            add_service,
            add_observation,
            add_finding,
            import_nmap,
            report_markdown
        ])
        .run(tauri::generate_context!())
        .expect("error while running ARX desktop");
}
