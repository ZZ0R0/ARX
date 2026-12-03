import { invoke } from "@tauri-apps/api/core";

export interface RuntimeDiagnostics {
  schema_version: 1;
  status: "ready";
  version: string;
  config_source: "defaults" | "file";
  config: { schema_version: 1; log_level: "error" | "warn" | "info" | "debug" };
  paths: Record<"config_dir" | "data_dir" | "state_dir" | "cache_dir" | "workspaces_dir" | "config_file", string>;
  uptime_seconds: number;
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function valid(value: unknown): value is RuntimeDiagnostics {
  if (!record(value) || value.schema_version !== 1 || value.status !== "ready" || typeof value.version !== "string") return false;
  if (value.config_source !== "defaults" && value.config_source !== "file") return false;
  const { config, paths, uptime_seconds } = value;
  return record(config) && config.schema_version === 1
    && ["error", "warn", "info", "debug"].some((level) => level === config.log_level)
    && record(paths)
    && ["config_dir", "data_dir", "state_dir", "cache_dir", "workspaces_dir", "config_file"].every((key) => typeof paths[key] === "string")
    && typeof uptime_seconds === "number" && Number.isSafeInteger(uptime_seconds) && uptime_seconds >= 0;
}

export async function getRuntime(): Promise<RuntimeDiagnostics> {
  const response = await invoke<unknown>("runtime_diagnostics");
  if (!valid(response)) throw new Error("Unsupported ARX runtime contract.");
  return response;
}

export function runtimeError(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (record(error) && typeof error.message === "string") return error.message;
  return "Unable to initialize the native runtime.";
}
