import { useEffect, useState } from "react";
import { getDiagnostics } from "./diagnostics";
import type { AppDiagnostics } from "./diagnostics";
import "./App.css";

type State =
  | { kind: "loading" }
  | { kind: "ready"; data: AppDiagnostics }
  | { kind: "error"; message: string };

export default function App() {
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
    return () => { active = false; };
  }, [revision]);

  return (
    <main className="shell">
      <header className="header"><strong className="brand">ARX</strong><span>FOUNDATION / FND-01</span></header>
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
        <button disabled={state.kind === "loading"} onClick={() => { setState({ kind: "loading" }); setRevision((value) => value + 1); }}>Refresh diagnostics</button>
      </section>
      <footer>Development build · Metadata only · No mission is loaded.</footer>
    </main>
  );
}
