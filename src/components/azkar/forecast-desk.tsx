"use client";
import { useState } from "react";
type Data = {
  status: string;
  reason: string;
  observed: number;
  model: {
    training: number;
    holdout: number;
    brier: number;
    baselineBrier: number;
    auc: number;
    cutoff: string;
    eligible: boolean;
  } | null;
  tasks: {
    id: string;
    title: string;
    dueDate: string;
    priority: string;
    status: string;
    overdue: boolean;
    probability: number | null;
    action: string;
  }[];
};
export function ForecastDesk() {
  const [data, setData] = useState<Data | null>(null),
    [confirmed, setConfirmed] = useState(false),
    [busy, setBusy] = useState(false),
    [msg, setMsg] = useState("");
  async function run() {
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch("/api/azkar/forecast", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ confirmObserved: confirmed }),
      });
      if (!r.ok) throw Error("Forecast unavailable");
      setData(await r.json());
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Request failed");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="space-y-5">
      <header className="rounded-xl bg-teal-950 p-6 text-white">
        <h1 className="text-2xl font-bold">Predictive compliance workload</h1>
        <p className="mt-2 text-sm">
          Forecast the risk of missing the first internal task approval deadline. This is not a
          prediction of a Halal certification outcome.
        </p>
      </header>
      <label className="flex items-start gap-2 rounded border p-4 text-sm">
        <input
          type="checkbox"
          checked={confirmed}
          onChange={(e) => {
            setConfirmed(e.target.checked);
            setData(null);
          }}
        />
        I confirm that historical team task records used for modelling are genuine observed internal
        outcomes, not mock exercises or fabricated records.
      </label>
      <button
        disabled={busy}
        className="rounded bg-teal-700 px-4 py-2 text-white disabled:opacity-50"
        onClick={run}
      >
        {confirmed ? "Fit and evaluate shadow model" : "Inspect available history"}
      </button>
      {msg && <p role="alert">{msg}</p>}
      {data && (
        <>
          <section className="rounded border p-4">
            <h2 className="font-semibold">{data.status}</h2>
            <p>{data.reason}</p>
            <p>Observed matured tasks: {data.observed}</p>
            {data.model && (
              <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
                {[
                  ["Training", data.model.training],
                  ["Holdout", data.model.holdout],
                  [
                    "Brier / baseline",
                    data.model.brier.toFixed(3) + " / " + data.model.baselineBrier.toFixed(3),
                  ],
                  ["ROC-AUC", data.model.auc.toFixed(3)],
                ].map(([k, v]) => (
                  <div className="rounded border p-3" key={k}>
                    {k}
                    <p className="text-xl font-semibold">{v}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
          <section className="rounded border p-4">
            <h2 className="font-semibold">Pre-emptive actions</h2>
            {data.tasks.map((t) => (
              <div key={t.id} className="border-t py-3">
                <strong>{t.title}</strong>
                <p>
                  {t.dueDate} · {t.priority} ·{" "}
                  {t.overdue
                    ? "Overdue"
                    : t.probability === null
                      ? "No validated probability"
                      : Math.round(t.probability * 100) + "% estimated late approval risk (shadow)"}
                </p>
                <p className="text-sm">{t.action}</p>
              </div>
            ))}
          </section>
        </>
      )}
    </main>
  );
}
