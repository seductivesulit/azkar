"use client";
import { useState } from "react";
import {
  origins,
  evidenceKeys,
  evidenceLabels,
  triageMaterial,
  type Material,
  type Origin,
  type EvidenceKey,
} from "@/lib/domain/azkar-ingredient-triage";
const fresh = (): Material => ({
  name: "",
  origin: "unknown",
  certificate: "not-assessed",
  evidence: Object.fromEntries(evidenceKeys.map((k) => [k, false])) as Record<EvidenceKey, boolean>,
});
export function IngredientTriage() {
  const [material, setMaterial] = useState(fresh),
    [result, setResult] = useState<ReturnType<typeof triageMaterial> | null>(null);
  function patch(p: Partial<Material>) {
    setMaterial((m) => ({ ...m, ...p }));
    setResult(null);
  }
  function exportResult() {
    if (!result) return;
    const url = URL.createObjectURL(
      new Blob(
        [JSON.stringify({ material, result, generatedAt: new Date().toISOString() }, null, 2)],
        { type: "application/json" },
      ),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "azkar-material-review.json";
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <section className="space-y-4 rounded-xl border border-tq-ln p-5">
      <div>
        <p className="text-xs uppercase tracking-widest text-teal-600">Offline evidence exercise</p>
        <h2 className="text-xl font-bold">Ingredient and processing-aid intelligence</h2>
        <p className="text-sm text-tq-mut">
          Check evidence readiness locally. No data is sent to an API or saved by this exercise.
        </p>
      </div>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          setResult(triageMaterial(material));
        }}
      >
        <div className="grid gap-3 md:grid-cols-2">
          <label className="text-sm">
            Material or E-number
            <input
              required
              maxLength={150}
              value={material.name}
              onChange={(e) => patch({ name: e.target.value })}
              className="mt-1 block w-full rounded border bg-tq-bg p-2"
              placeholder="e.g. E471"
            />
          </label>
          <label className="text-sm">
            Declared origin
            <select
              value={material.origin}
              onChange={(e) => patch({ origin: e.target.value as Origin })}
              className="mt-1 block w-full rounded border bg-tq-bg p-2"
            >
              {origins.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
          <label className="text-sm md:col-span-2">
            Applicable certificate assessment
            <select
              value={material.certificate}
              onChange={(e) => patch({ certificate: e.target.value as Material["certificate"] })}
              className="mt-1 block w-full rounded border bg-tq-bg p-2"
            >
              <option value="not-assessed">Not assessed</option>
              <option value="matched">Reviewed and matched (self-declared)</option>
              <option value="missing">Missing</option>
              <option value="expired">Expired</option>
              <option value="mismatch">Scope or manufacturer mismatch</option>
            </select>
          </label>
        </div>
        <fieldset className="grid gap-2 md:grid-cols-2">
          <legend className="mb-2 font-medium">Available evidence (self-declared)</legend>
          {evidenceKeys.map((k) => (
            <label key={k} className="flex gap-2 rounded border border-tq-ln p-2 text-sm">
              <input
                type="checkbox"
                checked={material.evidence[k]}
                onChange={(e) =>
                  patch({ evidence: { ...material.evidence, [k]: e.target.checked } })
                }
              />
              {evidenceLabels[k]}
            </label>
          ))}
        </fieldset>
        <div className="flex flex-wrap gap-2">
          <button
            disabled={!material.name.trim()}
            className="rounded-lg bg-teal-700 px-4 py-2 font-medium text-white disabled:opacity-50"
          >
            Assess evidence
          </button>
          <button
            type="button"
            className="rounded border px-4 py-2"
            onClick={() => {
              setMaterial(fresh());
              setResult(null);
            }}
          >
            Reset
          </button>
        </div>
      </form>
      {result && (
        <div role="status" className="space-y-3 rounded-lg border border-tq-ln p-4">
          <h3 className="font-bold">{result.status.replaceAll("_", " ")}</h3>
          <p className="text-sm">{result.notice}</p>
          {result.missing.length > 0 && (
            <div>
              <h4 className="font-medium">Outstanding evidence</h4>
              <ul className="list-disc pl-5 text-sm">
                {result.missing.map((x) => (
                  <li key={x.key}>{x.label}</li>
                ))}
              </ul>
            </div>
          )}
          {result.flags.map((x) => (
            <div key={x.title} className="rounded border border-amber-500/40 p-3 text-sm">
              <strong>{x.title}</strong>
              <p>{x.action}</p>
            </div>
          ))}
          <button type="button" onClick={exportResult} className="rounded border px-3 py-2 text-sm">
            Download evidence review JSON
          </button>
        </div>
      )}
    </section>
  );
}
