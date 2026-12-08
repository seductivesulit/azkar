"use client";
import { useState, useRef } from "react";
import Link from "next/link";
import { citationLine } from "@/lib/domain/azkar-source-parts";
import {
  Search,
  BookOpen,
  Library,
  ArrowUpRight,
  ShieldCheck,
  FileSearch,
  ChevronRight,
} from "lucide-react";
type Passage = {
  id: string;
  source: string;
  title: string;
  locator: string;
  kind: string;
  reviewStatus: string;
  text: string;
  sha256: string;
};
type Results = {
  mode: string;
  results: Passage[];
  sources: number;
  categories: { kind: string; count: number }[];
};
const kinds = [
  ["all", "All accessible sources"],
  ["official-copy", "Official copies"],
  ["training", "Core learning"],
  ["training-reference", "Implementation study"],
  ["ocr-review", "Circulars / OCR"],
  ["standard-review", "Standards under review"],
  ["review-required", "Research references"],
  ["preview", "Previews"],
];
const name = (k: string) => kinds.find((x) => x[0] === k)?.[1] ?? k;
const examples = [
  "MS 2400-2 warehouse segregation",
  "Halal Executive qualifications",
  "MS 2634 cosmetics preparation",
  "MHMS internal audit frequency",
  "MS 2809 authentication research",
  "Pekeliling 1/2020 HCA",
];
export function KnowledgeExplorer() {
  const [q, setQ] = useState(""),
    [kind, setKind] = useState("all"),
    [result, setResult] = useState<Results | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [submitted, setSubmitted] = useState(""),
    [expanded, setExpanded] = useState<string | null>(null);
  const lock = useRef(false);
  async function search(query = q, category = kind) {
    if (lock.current || query.trim().length < 3) return;
    lock.current = true;
    setBusy(true);
    setError("");
    setResult(null);
    setSubmitted(query);
    setExpanded(null);
    try {
      const r = await fetch("/api/azkar/knowledge-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, kind: category }),
        signal: AbortSignal.timeout(45000),
      });
      const x = await r.json();
      if (!r.ok) throw Error(x.error || "Search failed");
      setResult(x);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Search failed");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <main className="azkar-workspace mx-auto max-w-6xl space-y-6">
      <header className="azkar-premium-hero">
        <div className="relative z-10">
          <p className="azkar-eyebrow">AZKAR / Knowledge intelligence</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
            Explore the evidence.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/80">
            Search regulatory text, implementation playbooks, circulars and learning resources
            together. Find relevant passages with original-source locators, without sending your
            search to an external AI.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs">
            <span className="azkar-hero-tag">
              <ShieldCheck size={15} /> Local retrieval
            </span>
            <span className="azkar-hero-tag">
              <Library size={15} /> Source provenance
            </span>
            <span className="azkar-hero-tag">
              <BookOpen size={15} /> English & Bahasa Melayu
            </span>
          </div>
        </div>
        <FileSearch
          className="absolute right-8 top-8 hidden size-40 opacity-10 md:block"
          strokeWidth={0.8}
        />
      </header>
      <section className="azkar-panel space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void search();
          }}
          className="space-y-3"
        >
          <label htmlFor="knowledge-query" className="text-sm font-semibold">
            Search the knowledge library
          </label>
          <div className="flex flex-wrap gap-2">
            <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-tq-ln px-3">
              <Search size={20} className="shrink-0 text-tq-mut" />
              <input
                id="knowledge-query"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                maxLength={1200}
                placeholder="Enter a clause, process, standard or question…"
                className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none"
              />
            </div>
            <button className="azkar-primary" disabled={busy || q.trim().length < 3} type="submit">
              {busy ? "Searching…" : "Search evidence"}
            </button>
          </div>
          <label className="flex flex-wrap items-center gap-2 text-sm">
            Source category
            <select
              value={kind}
              disabled={busy}
              onChange={(e) => {
                setKind(e.target.value);
                if (submitted) void search(submitted, e.target.value);
              }}
              className="rounded-lg border border-tq-ln bg-tq-over p-2"
            >
              {kinds.map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </form>
        <div className="flex flex-wrap gap-2">
          {examples.map((x) => (
            <button
              key={x}
              disabled={busy}
              className="azkar-chip"
              onClick={() => {
                setQ(x);
                void search(x);
              }}
            >
              {x}
              <ChevronRight size={13} />
            </button>
          ))}
        </div>
      </section>
      {busy && (
        <div role="status" className="azkar-panel text-sm">
          Ranking relevant passages from the local corpus…
        </div>
      )}
      {error && (
        <p role="alert" className="azkar-panel text-sm text-red-700 dark:text-red-300">
          {error}
        </p>
      )}
      {result && (
        <>
          <section className="azkar-panel">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">Source coverage</h2>
                <p className="text-sm text-tq-mut">
                  {result.sources} accessible, active sources ·{" "}
                  {result.mode === "hybrid-bge-m3"
                    ? "Hybrid semantic + lexical"
                    : "Lexical retrieval"}
                </p>
              </div>
              <Link href="/regulatory" className="text-sm font-medium underline">
                Source register
              </Link>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {result.categories
                .sort((a, b) => b.count - a.count)
                .map((c) => (
                  <button
                    type="button"
                    disabled={busy}
                    key={c.kind}
                    aria-pressed={kind === c.kind}
                    onClick={() => {
                      const next = kind === c.kind ? "all" : c.kind;
                      setKind(next);
                      void search(submitted, next);
                    }}
                    className="space-y-1 rounded-lg border border-tq-ln p-3 text-left hover:bg-tq-sub"
                  >
                    <div className="flex justify-between gap-2 text-xs">
                      <span>{name(c.kind)}</span>
                      <strong>{c.count}</strong>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-tq-fill">
                      <div
                        className="h-full rounded-full bg-teal-600"
                        style={{ width: (100 * c.count) / Math.max(1, result.sources) + "%" }}
                      />
                    </div>
                  </button>
                ))}
            </div>
          </section>
          <section aria-live="polite" className="space-y-3">
            <h2 className="text-xl font-semibold">{result.results.length} matching passages</h2>
            <p className="text-sm text-tq-mut">
              For “{submitted}” · Ranked matches, not a regulatory approval or a confidence
              percentage.
            </p>
            {!result.results.length && (
              <div className="azkar-panel text-sm">
                No matching accessible passage. Broaden the query or choose another category.
              </div>
            )}
            {result.results.map((p, i) => (
              <article className="azkar-panel space-y-3" key={p.id}>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="azkar-chip">Match {i + 1}</span>
                  <span className="font-medium text-tq-ok">{name(p.kind)}</span>
                  <span className="text-tq-mut">{p.reviewStatus}</span>
                </div>
                <h3 className="text-lg font-semibold">{p.title}</h3>
                <p className="text-xs text-tq-mut">{p.locator}</p>
                <p
                  className={
                    "whitespace-pre-wrap break-words text-sm leading-7 " +
                    (expanded === p.id ? "" : "line-clamp-5")
                  }
                >
                  {p.text}
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    className="text-sm underline"
                    aria-expanded={expanded === p.id}
                    onClick={() => setExpanded(expanded === p.id ? null : p.id)}
                  >
                    {expanded === p.id ? "Show less" : "Read passage"}
                  </button>
                  <Link
                    href={
                      "/regulatory?source=" +
                      encodeURIComponent(p.source) +
                      (citationLine(p.locator) ? "&line=" + citationLine(p.locator) : "") +
                      "#source-reader"
                    }
                    className="inline-flex items-center gap-1 text-sm font-medium text-tq-ok"
                  >
                    Open source <ArrowUpRight size={15} />
                  </Link>
                </div>
              </article>
            ))}
          </section>
        </>
      )}
    </main>
  );
}
