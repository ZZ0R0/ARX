#![forbid(unsafe_code)]

use arx_contracts::{AppDiagnostics, AppError, RuntimeDiagnostics};
use arx_contracts::{EntityInput, GraphSnapshot, InvestigationInput, RelationInput};
use arx_contracts::{EvidenceId, EvidenceInput, EvidenceRecord, LibraryPage, PackInfo};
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

mod diagnostic_dns;
mod diagnostic_http;
mod environment;
mod local_packages;
mod local_unit;
mod offline_certificate;
mod offline_trust;

#[tauri::command]
async fn local_unit_properties(unit: String, approved: bool) -> Result<String, AppError> {
    tauri::async_runtime::spawn_blocking(move || local_unit::collect(&unit, approved))
        .await
        .map_err(|_| {
            AppError::new(
                arx_contracts::ErrorCode::Internal,
                "Local unit worker failed",
            )
        })?
}

#[tauri::command]
async fn local_package_inventory(approved: bool) -> Result<String, AppError> {
    tauri::async_runtime::spawn_blocking(move || local_packages::collect(approved))
        .await
        .map_err(|_| {
            AppError::new(
                arx_contracts::ErrorCode::Internal,
                "Local inventory worker failed",
            )
        })?
}

#[tauri::command]
async fn collect_dns_soa(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    host_id: HostId,
    port: u16,
    transport: String,
    expected_event: i64,
    expected_address: String,
    expected_domain: String,
    authorized: bool,
) -> Result<String, AppError> {
    let storage = store(&state)?.clone();
    tauri::async_runtime::spawn_blocking(move || {
        diagnostic_dns::collect(
            storage,
            workspace_id,
            host_id,
            port,
            transport,
            expected_event,
            expected_address,
            expected_domain,
            authorized,
        )
    })
    .await
    .map_err(|_| {
        AppError::new(
            arx_contracts::ErrorCode::Internal,
            "DNS diagnostic worker failed",
        )
    })?
}

#[tauri::command]
async fn collect_http_headers(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    host_id: HostId,
    port: u16,
    expected_event: i64,
    expected_address: String,
    expected_scheme: String,
    authorized: bool,
) -> Result<String, AppError> {
    let storage = store(&state)?.clone();
    tauri::async_runtime::spawn_blocking(move || {
        diagnostic_http::collect(
            storage,
            workspace_id,
            host_id,
            port,
            expected_event,
            expected_address,
            expected_scheme,
            authorized,
        )
    })
    .await
    .map_err(|_| {
        AppError::new(
            arx_contracts::ErrorCode::Internal,
            "HTTP diagnostic worker failed",
        )
    })?
}

#[tauri::command]
async fn verify_public_trust(
    leaf: String,
    roots: String,
    intermediates: String,
    identity: String,
    epoch_seconds: i64,
    approved: bool,
) -> Result<serde_json::Value, AppError> {
    tauri::async_runtime::spawn_blocking(move || {
        offline_trust::verify(
            leaf,
            roots,
            intermediates,
            identity,
            epoch_seconds,
            approved,
        )
    })
    .await
    .map_err(|_| {
        AppError::new(
            arx_contracts::ErrorCode::Internal,
            "Trust review worker failed",
        )
    })?
}

#[tauri::command]
async fn inspect_public_certificate(pem: String) -> Result<String, AppError> {
    tauri::async_runtime::spawn_blocking(move || offline_certificate::inspect(pem))
        .await
        .map_err(|_| {
            AppError::new(
                arx_contracts::ErrorCode::Internal,
                "Certificate inspection worker failed",
            )
        })?
}

#[tauri::command]
async fn inspect_ssh_public_key(raw: String) -> Result<String, AppError> {
    tauri::async_runtime::spawn_blocking(move || arx_storage::inspect_ssh_public_key(&raw))
        .await
        .map_err(|_| {
            AppError::new(
                arx_contracts::ErrorCode::Internal,
                "Public key inspection worker failed",
            )
        })?
}

#[tauri::command]
async fn local_environment() -> Result<serde_json::Value, AppError> {
    tauri::async_runtime::spawn_blocking(environment::inspect)
        .await
        .map_err(|_| {
            AppError::new(
                arx_contracts::ErrorCode::Internal,
                "Environment inspection worker failed",
            )
        })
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
async fn assessment_snapshot(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
) -> Result<arx_storage::AssessmentSnapshot, AppError> {
    let storage = store(&state)?.clone();
    tauri::async_runtime::spawn_blocking(move || storage.assessment_snapshot(workspace_id))
        .await
        .map_err(|_| {
            AppError::new(
                arx_contracts::ErrorCode::Internal,
                "Assessment snapshot worker failed",
            )
        })?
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
async fn register_hosts(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    addresses: Vec<String>,
) -> Result<serde_json::Value, AppError> {
    let storage = store(&state)?.clone();
    tauri::async_runtime::spawn_blocking(move || storage.register_hosts(workspace_id, &addresses))
        .await
        .map_err(|_| {
            AppError::new(
                arx_contracts::ErrorCode::Internal,
                "Host registration worker failed",
            )
        })?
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
async fn preview_scan(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    raw: String,
    format: String,
) -> Result<serde_json::Value, AppError> {
    let storage = store(&state)?.clone();
    tauri::async_runtime::spawn_blocking(move || storage.preview_scan(workspace_id, &raw, &format))
        .await
        .map_err(|_| AppError::new(arx_contracts::ErrorCode::Internal, "Preview worker failed"))?
}
#[tauri::command]
async fn import_scan(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    raw: String,
    format: String,
) -> Result<ImportSummary, AppError> {
    store(&state)?.import_scan(workspace_id, &raw, &format)
}
#[tauri::command]
async fn import_scan_checked(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    raw: String,
    format: String,
    revision: String,
    digest: String,
) -> Result<ImportSummary, AppError> {
    let storage = store(&state)?.clone();
    tauri::async_runtime::spawn_blocking(move || {
        storage.import_scan_checked(workspace_id, &raw, &format, Some(&revision), Some(&digest))
    })
    .await
    .map_err(|_| AppError::new(arx_contracts::ErrorCode::Internal, "Import worker failed"))?
}
#[tauri::command]
async fn import_scan_selected(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    raw: String,
    format: String,
    revision: String,
    digest: String,
    selected: Vec<String>,
) -> Result<ImportSummary, AppError> {
    let storage = store(&state)?.clone();
    tauri::async_runtime::spawn_blocking(move || {
        storage.import_scan_selection(
            workspace_id,
            &raw,
            &format,
            Some(&revision),
            Some(&digest),
            Some(&selected),
        )
    })
    .await
    .map_err(|_| AppError::new(arx_contracts::ErrorCode::Internal, "Import worker failed"))?
}
#[tauri::command]
async fn inventory_artifacts(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    before: Option<i64>,
) -> Result<serde_json::Value, AppError> {
    let storage = store(&state)?.clone();
    tauri::async_runtime::spawn_blocking(move || storage.inventory_artifacts(workspace_id, before))
        .await
        .map_err(|_| AppError::new(arx_contracts::ErrorCode::Internal, "Artifact worker failed"))?
}
#[tauri::command]
async fn inventory_artifact(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    id: i64,
) -> Result<serde_json::Value, AppError> {
    let storage = store(&state)?.clone();
    tauri::async_runtime::spawn_blocking(move || storage.inventory_artifact(workspace_id, id))
        .await
        .map_err(|_| AppError::new(arx_contracts::ErrorCode::Internal, "Artifact worker failed"))?
}
#[tauri::command]
async fn inventory_export(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
) -> Result<serde_json::Value, AppError> {
    let storage = store(&state)?.clone();
    tauri::async_runtime::spawn_blocking(move || storage.inventory_export(workspace_id))
        .await
        .map_err(|_| {
            AppError::new(
                arx_contracts::ErrorCode::Internal,
                "Inventory worker failed",
            )
        })?
}
#[tauri::command]
async fn service_history(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    host_id: HostId,
    transport: String,
    port: u16,
    before: Option<i64>,
) -> Result<serde_json::Value, AppError> {
    store(&state)?.service_history(workspace_id, host_id, &transport, port, before)
}
#[tauri::command]
async fn report_markdown(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
) -> Result<String, AppError> {
    let storage = store(&state)?.clone();
    tauri::async_runtime::spawn_blocking(move || storage.assessment_report(workspace_id))
        .await
        .map_err(|_| {
            AppError::new(
                arx_contracts::ErrorCode::Internal,
                "Report snapshot worker failed",
            )
        })?
}

#[tauri::command]
async fn graph_snapshot(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
) -> Result<GraphSnapshot, AppError> {
    store(&state)?.graph_snapshot(workspace_id)
}
#[tauri::command]
async fn add_graph_entity(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    input: EntityInput,
) -> Result<String, AppError> {
    store(&state)?.add_entity(workspace_id, input)
}
#[tauri::command]
async fn preview_fact_batch(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    host_id: HostId,
    endpoint: Option<String>,
    metadata_kind: Option<String>,
    source: String,
    raw: String,
) -> Result<serde_json::Value, AppError> {
    let storage = store(&state)?.clone();
    tauri::async_runtime::spawn_blocking(move || {
        storage.review_fact_batch(
            workspace_id,
            host_id,
            endpoint.as_deref(),
            metadata_kind.as_deref(),
            &source,
            &raw,
            None,
        )
    })
    .await
    .map_err(|_| {
        AppError::new(
            arx_contracts::ErrorCode::Internal,
            "Fact preview worker failed",
        )
    })?
}
#[tauri::command]
async fn import_fact_batch(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    host_id: HostId,
    endpoint: Option<String>,
    metadata_kind: Option<String>,
    source: String,
    raw: String,
    expected_event: i64,
) -> Result<serde_json::Value, AppError> {
    let storage = store(&state)?.clone();
    tauri::async_runtime::spawn_blocking(move || {
        storage.review_fact_batch(
            workspace_id,
            host_id,
            endpoint.as_deref(),
            metadata_kind.as_deref(),
            &source,
            &raw,
            Some(expected_event),
        )
    })
    .await
    .map_err(|_| {
        AppError::new(
            arx_contracts::ErrorCode::Internal,
            "Fact import worker failed",
        )
    })?
}
#[tauri::command]
async fn revise_fact_batch(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    host_id: HostId,
    endpoint: Option<String>,
    metadata_kind: Option<String>,
    source: String,
    raw: String,
    expected_event: i64,
    expected_id: String,
    expected_revision: i64,
) -> Result<serde_json::Value, AppError> {
    let storage = store(&state)?.clone();
    tauri::async_runtime::spawn_blocking(move || {
        storage.revise_fact_batch(
            workspace_id,
            host_id,
            endpoint.as_deref(),
            metadata_kind.as_deref(),
            &source,
            &raw,
            expected_event,
            &expected_id,
            expected_revision,
        )
    })
    .await
    .map_err(|_| {
        AppError::new(
            arx_contracts::ErrorCode::Internal,
            "Fact revision worker failed",
        )
    })?
}
#[tauri::command]
async fn add_graph_relation(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    input: RelationInput,
) -> Result<(), AppError> {
    store(&state)?.add_relation(workspace_id, input)
}
#[tauri::command]
async fn add_investigation(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    input: InvestigationInput,
) -> Result<(), AppError> {
    store(&state)?.add_investigation(workspace_id, input)
}
#[tauri::command]
async fn save_review_checked(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    expected_event: i64,
    id: Option<i64>,
    input: InvestigationInput,
    status: String,
    result: String,
) -> Result<i64, AppError> {
    store(&state)?.save_review_checked(workspace_id, expected_event, id, input, &status, &result)
}
#[tauri::command]
async fn observe_batch(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    host_id: HostId,
    source: String,
    entries: Vec<String>,
) -> Result<usize, AppError> {
    store(&state)?.observe_batch(workspace_id, host_id, &source, entries)
}
#[tauri::command]
async fn update_investigation(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    id: i64,
    status: String,
    result: String,
) -> Result<(), AppError> {
    store(&state)?.update_investigation(workspace_id, id, &status, &result)
}

#[tauri::command]
async fn evidence_attach(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    input: EvidenceInput,
) -> Result<EvidenceRecord, AppError> {
    store(&state)?.attach_evidence(workspace_id, input)
}
#[tauri::command]
async fn evidence_list(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
) -> Result<Vec<EvidenceRecord>, AppError> {
    store(&state)?.evidence_list(workspace_id)
}
#[tauri::command]
async fn evidence_content(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    id: EvidenceId,
) -> Result<Vec<u8>, AppError> {
    store(&state)?.evidence_content(workspace_id, id)
}
#[tauri::command]
async fn knowledge_import(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    raw: String,
    format: String,
) -> Result<PackInfo, AppError> {
    let storage = store(&state)?.clone();
    tauri::async_runtime::spawn_blocking(move || {
        storage.import_knowledge(workspace_id, &raw, &format)
    })
    .await
    .map_err(|_| {
        AppError::new(
            arx_contracts::ErrorCode::Internal,
            "Reference import worker failed",
        )
    })?
}
#[tauri::command]
async fn knowledge_packs(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
) -> Result<Vec<PackInfo>, AppError> {
    store(&state)?.knowledge_packs(workspace_id)
}
#[tauri::command]
async fn knowledge_search(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    query: String,
    offset: u32,
) -> Result<LibraryPage, AppError> {
    store(&state)?.search_knowledge(workspace_id, &query, offset)
}

use arx_contracts::{ContextSnapshot, PermissionInput, SessionInput};
#[tauri::command]
async fn context_snapshot(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
) -> Result<ContextSnapshot, AppError> {
    store(&state)?.context_snapshot(workspace_id)
}
#[tauri::command]
async fn record_session(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    input: SessionInput,
) -> Result<String, AppError> {
    store(&state)?.record_session(workspace_id, input)
}
#[tauri::command]
async fn close_session(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    id: String,
) -> Result<(), AppError> {
    store(&state)?.close_session(workspace_id, &id)
}
#[tauri::command]
async fn record_permission(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    input: PermissionInput,
) -> Result<(), AppError> {
    store(&state)?.record_permission(workspace_id, input)
}

#[tauri::command]
async fn knowledge_builtin(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
) -> Result<PackInfo, AppError> {
    store(&state)?.install_reference_catalog(workspace_id)
}
#[tauri::command]
async fn knowledge_filter(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    filter: arx_contracts::KnowledgeFilter,
) -> Result<LibraryPage, AppError> {
    store(&state)?.filter_knowledge(workspace_id, filter)
}
#[tauri::command]
async fn knowledge_facets(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    pack_id: String,
) -> Result<serde_json::Value, AppError> {
    let storage = store(&state)?.clone();
    tauri::async_runtime::spawn_blocking(move || storage.knowledge_facets(workspace_id, &pack_id))
        .await
        .map_err(|_| {
            AppError::new(
                arx_contracts::ErrorCode::Internal,
                "Library facet worker failed",
            )
        })?
}
#[tauri::command]
async fn knowledge_plan(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    input: arx_contracts::ReferencePlanInput,
) -> Result<i64, AppError> {
    store(&state)?.plan_reference(workspace_id, input)
}

#[tauri::command]
async fn backup_create(
    state: tauri::State<'_, StoreState>,
    workspace_id: Option<WorkspaceId>,
) -> Result<arx_contracts::BackupReceipt, AppError> {
    let storage = store(&state)?.clone();
    tauri::async_runtime::spawn_blocking(move || storage.create_managed_backup(workspace_id))
        .await
        .map_err(|_| AppError::new(arx_contracts::ErrorCode::Internal, "Backup worker failed"))?
}
#[tauri::command]
async fn backup_audit(
    state: tauri::State<'_, StoreState>,
) -> Result<arx_contracts::BackupAudit, AppError> {
    let storage = store(&state)?.clone();
    tauri::async_runtime::spawn_blocking(move || storage.audit_backup())
        .await
        .map_err(|_| AppError::new(arx_contracts::ErrorCode::Internal, "Audit worker failed"))?
}

#[tauri::command]
async fn graph_position(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    position: arx_contracts::GraphPosition,
) -> Result<(), AppError> {
    store(&state)?.save_graph_position(workspace_id, position)
}
#[tauri::command]
async fn graph_reset_layout(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
) -> Result<(), AppError> {
    store(&state)?.reset_graph_layout(workspace_id)
}
#[tauri::command]
async fn graph_edit_entity(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    id: String,
    input: arx_contracts::EntityEdit,
) -> Result<(), AppError> {
    store(&state)?.edit_entity(workspace_id, &id, input)
}
#[tauri::command]
async fn graph_entity_history(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    id: String,
) -> Result<Vec<arx_contracts::EntityRevision>, AppError> {
    store(&state)?.entity_history(workspace_id, &id)
}

#[tauri::command]
async fn investigation_document(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    id: i64,
) -> Result<Option<String>, AppError> {
    store(&state)?.investigation_document(workspace_id, id)
}
#[tauri::command]
async fn report_draft_load(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
) -> Result<Option<arx_contracts::ReportDraft>, AppError> {
    store(&state)?.report_draft(workspace_id)
}
#[tauri::command]
async fn report_draft_save(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    input: arx_contracts::ReportDraftInput,
) -> Result<arx_contracts::ReportDraft, AppError> {
    store(&state)?.save_report_draft(workspace_id, input)
}

#[tauri::command]
async fn report_export(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    title: String,
    body: String,
    format: String,
) -> Result<arx_contracts::ReportExport, AppError> {
    let storage = store(&state)?.clone();
    tauri::async_runtime::spawn_blocking(move || {
        storage.export_reviewed_report(workspace_id, &title, &body, &format)
    })
    .await
    .map_err(|_| {
        AppError::new(
            arx_contracts::ErrorCode::Internal,
            "Report export worker failed",
        )
    })?
}

#[tauri::command]
async fn review_context(
    state: tauri::State<'_, RuntimeState>,
    snapshot: WorkspaceSnapshot,
    graph: GraphSnapshot,
) -> Result<arx_storage::ReviewProjection, AppError> {
    let dir = std::path::PathBuf::from(
        state
            .0
            .as_ref()
            .map_err(Clone::clone)?
            .diagnostics()
            .paths
            .config_dir,
    )
    .join("review-packs");
    tauri::async_runtime::spawn_blocking(move || {
        arx_storage::evaluate_review(&snapshot, &graph, &dir)
    })
    .await
    .map_err(|_| {
        AppError::new(
            arx_contracts::ErrorCode::Internal,
            "Review evaluation worker failed",
        )
    })?
}

#[tauri::command]
async fn review_workflow(
    nodes: Vec<arx_storage::WorkflowNode>,
    history: Vec<arx_storage::WorkflowHistory>,
) -> Result<arx_storage::WorkflowProjection, AppError> {
    tauri::async_runtime::spawn_blocking(move || arx_storage::evaluate_workflow(nodes, history))
        .await
        .map_err(|_| {
            AppError::new(
                arx_contracts::ErrorCode::Internal,
                "Review workflow worker failed",
            )
        })?
}

#[tauri::command]
async fn review_catalog(
    state: tauri::State<'_, RuntimeState>,
) -> Result<arx_storage::ReviewCatalog, AppError> {
    let dir = std::path::PathBuf::from(
        state
            .0
            .as_ref()
            .map_err(Clone::clone)?
            .diagnostics()
            .paths
            .config_dir,
    )
    .join("review-packs");
    tauri::async_runtime::spawn_blocking(move || arx_storage::review_catalog(&dir))
        .await
        .map_err(|_| {
            AppError::new(
                arx_contracts::ErrorCode::Internal,
                "Review catalog worker failed",
            )
        })?
}
#[tauri::command]
async fn review_pack_files(
    state: tauri::State<'_, RuntimeState>,
) -> Result<serde_json::Value, AppError> {
    let dir = std::path::PathBuf::from(
        state
            .0
            .as_ref()
            .map_err(Clone::clone)?
            .diagnostics()
            .paths
            .config_dir,
    )
    .join("review-packs");
    tauri::async_runtime::spawn_blocking(move || arx_storage::review_pack_files(&dir))
        .await
        .map_err(|_| {
            AppError::new(
                arx_contracts::ErrorCode::Internal,
                "Review pack listing worker failed",
            )
        })?
}
#[tauri::command]
async fn review_pack_set_enabled(
    state: tauri::State<'_, RuntimeState>,
    pack_id: String,
    digest: String,
    enabled: bool,
) -> Result<(), AppError> {
    let dir = std::path::PathBuf::from(
        state
            .0
            .as_ref()
            .map_err(Clone::clone)?
            .diagnostics()
            .paths
            .config_dir,
    )
    .join("review-packs");
    tauri::async_runtime::spawn_blocking(move || {
        arx_storage::set_review_pack_enabled(&dir, &pack_id, &digest, enabled)
    })
    .await
    .map_err(|_| {
        AppError::new(
            arx_contracts::ErrorCode::Internal,
            "Review pack state worker failed",
        )
    })?
}
#[tauri::command]
async fn review_pack_install(
    state: tauri::State<'_, RuntimeState>,
    raw: String,
) -> Result<String, AppError> {
    let dir = std::path::PathBuf::from(
        state
            .0
            .as_ref()
            .map_err(Clone::clone)?
            .diagnostics()
            .paths
            .config_dir,
    )
    .join("review-packs");
    tauri::async_runtime::spawn_blocking(move || arx_storage::install_review_pack(&dir, &raw))
        .await
        .map_err(|_| {
            AppError::new(
                arx_contracts::ErrorCode::Internal,
                "Review pack worker failed",
            )
        })?
}

#[tauri::command]
async fn review_pack_preview(
    state: tauri::State<'_, RuntimeState>,
    raw: String,
) -> Result<serde_json::Value, AppError> {
    let dir = std::path::PathBuf::from(
        state
            .0
            .as_ref()
            .map_err(Clone::clone)?
            .diagnostics()
            .paths
            .config_dir,
    )
    .join("review-packs");
    tauri::async_runtime::spawn_blocking(move || arx_storage::preview_review_pack(&dir, &raw))
        .await
        .map_err(|_| {
            AppError::new(
                arx_contracts::ErrorCode::Internal,
                "Review pack preview worker failed",
            )
        })?
}
#[tauri::command]
async fn review_pack_install_checked(
    state: tauri::State<'_, RuntimeState>,
    raw: String,
    digest: String,
) -> Result<String, AppError> {
    let dir = std::path::PathBuf::from(
        state
            .0
            .as_ref()
            .map_err(Clone::clone)?
            .diagnostics()
            .paths
            .config_dir,
    )
    .join("review-packs");
    tauri::async_runtime::spawn_blocking(move || {
        arx_storage::install_review_pack_checked(&dir, &raw, &digest)
    })
    .await
    .map_err(|_| {
        AppError::new(
            arx_contracts::ErrorCode::Internal,
            "Review pack installation worker failed",
        )
    })?
}

#[tauri::command]
async fn private_note_revision(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
) -> Result<i64, AppError> {
    store(&state)?.private_note_revision(workspace_id)
}
#[tauri::command]
async fn private_note_open(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    passphrase: String,
) -> Result<arx_storage::PrivateNote, AppError> {
    let storage = store(&state)?.clone();
    tauri::async_runtime::spawn_blocking(move || {
        storage.open_private_note(workspace_id, passphrase)
    })
    .await
    .map_err(|_| {
        AppError::new(
            arx_contracts::ErrorCode::Internal,
            "Private note worker failed",
        )
    })?
}
#[tauri::command]
async fn private_note_save(
    state: tauri::State<'_, StoreState>,
    workspace_id: WorkspaceId,
    expected: i64,
    passphrase: String,
    body: String,
) -> Result<i64, AppError> {
    let storage = store(&state)?.clone();
    tauri::async_runtime::spawn_blocking(move || {
        storage.save_private_note(workspace_id, expected, passphrase, body)
    })
    .await
    .map_err(|_| {
        AppError::new(
            arx_contracts::ErrorCode::Internal,
            "Private note worker failed",
        )
    })?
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
            verify_public_trust,
            local_unit_properties,
            local_package_inventory,
            collect_dns_soa,
            collect_http_headers,
            inspect_public_certificate,
            inspect_ssh_public_key,
            local_environment,
            app_diagnostics,
            runtime_diagnostics,
            list_workspaces,
            create_workspace,
            assessment_snapshot,
            workspace_snapshot,
            add_host,
            register_hosts,
            update_host,
            add_service,
            add_observation,
            observe_batch,
            add_finding,
            import_nmap,
            preview_scan,
            import_scan,
            import_scan_checked,
            import_scan_selected,
            inventory_artifacts,
            inventory_artifact,
            inventory_export,
            service_history,
            report_markdown,
            graph_snapshot,
            add_graph_entity,
            preview_fact_batch,
            import_fact_batch,
            revise_fact_batch,
            add_graph_relation,
            add_investigation,
            save_review_checked,
            update_investigation,
            evidence_attach,
            evidence_list,
            evidence_content,
            knowledge_import,
            knowledge_packs,
            knowledge_search,
            context_snapshot,
            record_session,
            close_session,
            record_permission,
            knowledge_builtin,
            knowledge_filter,
            knowledge_facets,
            knowledge_plan,
            backup_create,
            backup_audit,
            graph_position,
            graph_reset_layout,
            graph_edit_entity,
            graph_entity_history,
            investigation_document,
            report_draft_load,
            report_draft_save,
            report_export,
            review_context,
            review_workflow,
            review_catalog,
            review_pack_files,
            review_pack_set_enabled,
            review_pack_install,
            review_pack_preview,
            review_pack_install_checked,
            private_note_revision,
            private_note_open,
            private_note_save
        ])
        .run(tauri::generate_context!())
        .expect("error while running ARX desktop");
}
