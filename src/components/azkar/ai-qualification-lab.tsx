"use client";
import { useState } from "react";
import { fixtures } from "@/lib/ai/governance/evaluation-fixtures";
export function AiQualificationLab() {
  const [provider, setProvider] = useState("ollama"),
    [fixtureId, setFixture] = useState("synthetic-tutor"),
    [advanced, setAdvanced] = useState(false),
    [consent, setConsent] = useState(false),
    [busy, setBusy] = useState(false),
    [result, setResult] = useState("");
  async function run() {
    setBusy(true);
    setResult("");
    try {
      const r = await fetch("/api/azkar/ai/evaluation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, fixtureId, advanced, confirmExternal: consent }),
      });
      setResult(JSON.stringify(await r.json(), null, 2));
    } catch {
      setResult("Evaluation request failed");
    } finally {
      setBusy(false);
    }
  }
  return (
    <details className="rounded-2xl border p-4">
      <summary className="cursor-pointer font-semibold">
        AI provider and agentic qualification laboratory
      </summary>
      <p className="my-2 text-xs opacity-75">
        Authorized training administrators only. Server-owned fictional fixtures; no real applicant
        or regulatory data is transmitted. Hosted models require verified free-account
        authorization.
      </p>
      <div className="flex flex-wrap gap-3">
        <label className="text-xs">
          Provider{" "}
          <select
            className="rounded border bg-transparent p-2"
            value={provider}
            onChange={(e) => {
              setProvider(e.target.value);
              setAdvanced(false);
            }}
          >
            {["ollama", "groq", "nvidia", "cloudflare", "openrouter"].map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <label className="text-xs">
          Fixture{" "}
          <select
            className="max-w-full rounded border bg-transparent p-2"
            value={fixtureId}
            onChange={(e) => setFixture(e.target.value)}
          >
            {fixtures.map((f) => (
              <option key={f.id}>{f.id}</option>
            ))}
          </select>
        </label>
      </div>
      {provider === "nvidia" && (
        <label className="my-2 flex gap-2 text-xs">
          <input
            type="checkbox"
            checked={advanced}
            onChange={(e) => {
              setAdvanced(e.target.checked);
              if (e.target.checked) setFixture("synthetic-synthesis");
            }}
          />
          Advanced MCP tool loop
        </label>
      )}
      <label className="my-2 flex gap-2 text-xs">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />I
        authorize this fictional test on the selected provider.
      </label>
      <button
        disabled={!consent || busy}
        onClick={run}
        className="rounded border px-3 py-2 text-sm disabled:opacity-40"
      >
        {busy ? "Evaluating…" : "Run qualification"}
      </button>
      {result && (
        <pre
          className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap break-all rounded border p-3 text-xs"
          role="status"
        >
          {result}
        </pre>
      )}
    </details>
  );
}
