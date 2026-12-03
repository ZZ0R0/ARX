import { useEffect, useState } from "react";
import { getDiagnostics } from "./diagnostics";
import type { AppDiagnostics } from "./diagnostics";
import { getRuntime, runtimeError } from "./runtime";
import type { RuntimeDiagnostics } from "./runtime";
import "./App.css";

type State =
  | { kind: "loading" }
  | { kind: "ready"; data: AppDiagnostics }
  | { kind: "error"; message: string };

type RuntimeState =
  | { kind: "loading" }
  | { kind: "ready"; data: RuntimeDiagnostics }
  | { kind: "error"; message: string };

export default function App() {
  const [runtime, setRuntime] = useState<RuntimeState>({ kind: "loading" });
  const [state, setState] = useState<State>({ kind: "loading" });
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    getDiagnostics().then(
      (data) => { if (active) setState({ kind: "ready", data }); },
      (error: unknown) => {
        if (active) setState({ kind: "error", message: error instanceof Error ? error.message : "Unable to read native diagnostics." });
      },
    );
    getRuntime().then(
      (data) => { if (active) setRuntime({ kind: "ready", data }); },
      (error: unknown) => { if (active) setRuntime({ kind: "error", message: runtimeError(error) }); },
    );
    return () => { active = false; };
  }, [revision]);

  return (
    <main className="shell">
      <header className="header"><strong className="brand">ARX</strong><span>FOUNDATION / FND-02</span></header>
      <section className="panel" aria-live="polite">
        <p className="eyebrow">APPLICATION CORE</p>
        <h1>Native diagnostics</h1>
        <p className="muted">Shared Rust metadata over the Tauri IPC boundary.</p>
        {state.kind === "loading" && <p>Connecting to the native core...</p>}
        {state.kind === "error" && <p role="alert" className="error">{state.message}</p>}
        {state.kind === "ready" && <>
          <p className="status">Foundation metadata available</p>
          <dl>
            <dt>Version</dt><dd>{state.data.build.version}</dd>
            <dt>Contract schema</dt><dd>{state.data.schema_version}</dd>
            <dt>Platform</dt><dd>{state.data.build.operating_system} / {state.data.build.architecture}</dd>
            <dt>Offline-first policy</dt><dd>{state.data.policy.offline_first ? "Enabled" : "Disabled"}</dd>
            <dt>Artificial intelligence</dt><dd>{state.data.policy.artificial_intelligence ? "Enabled" : "Disabled"}</dd>
            <dt>Autonomous execution</dt><dd>{state.data.policy.autonomous_execution ? "Enabled" : "Disabled"}</dd>
          </dl>
        </>}
        <button disabled={state.kind === "loading" || runtime.kind === "loading"} onClick={() => { setState({ kind: "loading" }); setRuntime({ kind: "loading" }); setRevision((value) => value + 1); }}>Refresh diagnostics</button>
      </section>
      <section className="panel" aria-live="polite">
        <p className="eyebrow">APPLICATION RUNTIME</p>
        <h1>Local runtime</h1>
        {runtime.kind === "loading" && <p>Reading runtime state...</p>}
        {runtime.kind === "error" && <p role="alert" className="error">{runtime.message} Restart ARX after correcting the configuration or directory permissions.</p>}
        {runtime.kind === "ready" && <>
          <p className="status">Runtime initialized</p>
          <dl>
            <dt>Runtime schema</dt><dd>{runtime.data.schema_version}</dd>
            <dt>Configuration source</dt><dd>{runtime.data.config_source}</dd>
            <dt>Log level</dt><dd>{runtime.data.config.log_level}</dd>
            <dt>Uptime (snapshot)</dt><dd>{runtime.data.uptime_seconds} s</dd>
            <dt>Configuration file</dt><dd>{runtime.data.paths.config_file}</dd>
            <dt>Data directory</dt><dd>{runtime.data.paths.data_dir}</dd>
            <dt>Workspace directory</dt><dd>{runtime.data.paths.workspaces_dir}</dd>
            <dt>State directory</dt><dd>{runtime.data.paths.state_dir}</dd>
            <dt>Cache directory</dt><dd>{runtime.data.paths.cache_dir}</dd>
          </dl>
        </>}
      </section>
      <footer>Development build · Local runtime · No mission is loaded.</footer>
    </main>
  );
}
