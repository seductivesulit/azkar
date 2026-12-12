"use client";
import { useState } from "react";
import { IngredientTriage } from "./ingredient-triage";
import { FiqhReferenceDesk } from "./fiqh-reference-desk";
import { providers, type Provider } from "@/lib/domain/azkar-public-references";
type Result = {
  publisher: string;
  sourceUrl: string;
  terms: string;
  retrievedAt: string;
  classification: string;
  data: unknown;
};
export function PublicReferenceDesk() {
  const [provider, setProvider] = useState<Provider>("quran-catalogue"),
    [query, setQuery] = useState(""),
    [language, setLanguage] = useState<"en" | "ms">("en"),
    [confirmed, setConfirmed] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [result, setResult] = useState<Result | null>(null);
  const selected = providers.find((p) => p.id === provider)!;
  async function lookup() {
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/azkar/public-references", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, query: query.trim(), language, confirmPublic: confirmed }),
      });
      const value = await res.json();
      if (!res.ok) throw Error(value.error || "Lookup failed");
      setResult(value);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lookup failed");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <header>
        <p className="text-xs font-semibold uppercase tracking-widest text-teal-600">
          AZKAR · Open knowledge
        </p>
        <h1 className="text-3xl font-bold">Public Reference Laboratory</h1>
        <p className="mt-2 text-sm text-tq-mut">
          Explore primary Islamic texts, food product metadata, chemical identities and Malaysian
          open datasets without a paid API.
        </p>
      </header>
      <form
        className="space-y-4 rounded-xl border border-tq-ln p-5"
        onSubmit={(e) => {
          e.preventDefault();
          void lookup();
        }}
      >
        <label className="block text-sm font-medium">
          Source
          <select
            disabled={busy}
            className="mt-2 block w-full rounded-lg border bg-tq-bg p-3"
            value={provider}
            onChange={(e) => {
              setProvider(e.target.value as Provider);
              setQuery("");
              setResult(null);
            }}
          >
            {providers.map((p) => (
              <option value={p.id} key={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          {selected.hint}
          <input
            disabled={busy}
            maxLength={100}
            required
            className="mt-2 block w-full rounded-lg border bg-tq-bg p-3"
            placeholder={selected.example}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <button
          disabled={busy}
          type="button"
          className="text-sm underline"
          onClick={() => setQuery(selected.example)}
        >
          Use example
        </button>
        <label className="block text-sm">
          Hadith language
          <select
            disabled={busy}
            className="ml-2 rounded border bg-tq-bg p-2"
            value={language}
            onChange={(e) => setLanguage(e.target.value as "en" | "ms")}
          >
            <option value="en">English</option>
            <option value="ms">Bahasa Malaysia</option>
          </select>
        </label>
        <label className="flex gap-2 text-sm">
          <input
            disabled={busy}
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
          />
          I confirm this is public lookup data only, not confidential applicant, supplier or product
          formulation information.
        </label>
        <button
          type="submit"
          disabled={busy || !confirmed || !query.trim()}
          className="rounded-lg bg-teal-700 px-5 py-3 font-semibold text-white disabled:opacity-50"
        >
          {busy ? "Retrieving…" : "Retrieve public reference"}
        </button>
        <p className="text-xs text-tq-mut">
          Publisher limits and terms apply. No automatic paid fallback.{" "}
          <a href={selected.terms} target="_blank" rel="noreferrer" className="underline">
            Publisher terms
          </a>
        </p>
      </form>
      {error && (
        <p role="alert" className="rounded-lg border border-red-500 p-3">
          {error}
        </p>
      )}
      {result && (
        <section className="space-y-3 rounded-xl border border-tq-ln p-5">
          <h2 className="text-xl font-semibold">{result.publisher}</h2>
          <p className="text-sm">{result.classification}</p>
          <p className="text-xs">Retrieved: {result.retrievedAt}</p>
          {provider === "malaysia" && (
            <p className="text-xs">
              Source: data.gov.my; consult the{" "}
              <a
                className="underline"
                href={"https://data.gov.my/data-catalogue/" + encodeURIComponent(query)}
                target="_blank"
                rel="noreferrer"
              >
                dataset catalogue
              </a>{" "}
              for publisher and license.
            </p>
          )}
          {provider.startsWith("quran-") && (
            <p className="text-xs">
              QuranEnc original translation record; consult its translation catalogue for
              edition/version. No modified translations.
            </p>
          )}
          <a
            href={result.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="break-all text-sm underline"
          >
            Original publisher record
          </a>
          <pre className="max-h-[32rem] overflow-auto whitespace-pre-wrap break-words rounded-lg bg-tq-sub p-4 text-sm">
            {JSON.stringify(result.data, null, 2)}
          </pre>
        </section>
      )}
      <FiqhReferenceDesk />
      <IngredientTriage />
      <section className="rounded-xl border border-tq-ln p-5 text-sm">
        <h2 className="font-semibold">Evidence interpretation</h2>
        <p>
          Quran and hadith references are not Malaysian fatwa decisions. Product labels and chemical
          identity do not establish ingredient origin, processing method or Halal certification.
          Review authorized JAKIM sources and supplier evidence separately. Open Food Facts data is
          attributed to its contributors under ODbL; no bulk ingestion or redistribution is
          performed here.
        </p>
      </section>
    </div>
  );
}
