import { invoke } from "@tauri-apps/api/core";

export interface AppDiagnostics {
  schema_version: 1;
  status: "foundation_ok";
  build: {
    version: string;
    operating_system: string;
    architecture: string;
  };
  policy: {
    offline_first: boolean;
    artificial_intelligence: boolean;
    autonomous_execution: boolean;
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isDiagnostics(value: unknown): value is AppDiagnostics {
  if (!isRecord(value) || value.schema_version !== 1 || value.status !== "foundation_ok") return false;
  const { build, policy } = value;
  return isRecord(build) && isRecord(policy)
    && typeof build.version === "string"
    && typeof build.operating_system === "string"
    && typeof build.architecture === "string"
    && typeof policy.offline_first === "boolean"
    && typeof policy.artificial_intelligence === "boolean"
    && typeof policy.autonomous_execution === "boolean";
}

export async function getDiagnostics(): Promise<AppDiagnostics> {
  const response = await invoke<unknown>("app_diagnostics");
  if (!isDiagnostics(response)) throw new Error("Unsupported ARX diagnostics contract.");
  return response;
}
