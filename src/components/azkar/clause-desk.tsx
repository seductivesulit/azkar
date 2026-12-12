"use client";
import { useEffect, useState } from "react";
type Row = {
  id: string;
  title: string;
  document: string;
  clause: string;
  kind: string;
  status: string;
  candidate: { page: number; finding: string; sourceId: string; sha256: string } | null;
  review: { note: string; version: string; locator: string } | null;
};
type Source = { id: string; title: string; sha256: string; version: string; reviewed: boolean };
type Data = { rows: Row[]; sources: Source[]; canReview: boolean };
export function ClauseDesk() {
  const [d, setD] = useState<Data | null>(null),
    [q, setQ] = useState(""),
    [selected, setSelected] = useState(""),
    [source, setSource] = useState(""),
    [locator, setLocator] = useState(""),
    [excerpt, setExcerpt] = useState(""),
    [note, setNote] = useState(""),
    [status, setStatus] = useState("validated"),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  const endpoint = "/api/azkar/clauses",
    field = "w-full rounded border bg-transparent p-2";
  async function load() {
    const r = await fetch(endpoint, { cache: "no-store" });
    if (!r.ok) throw Error("Register unavailable");
    setD(await r.json());
  }
  useEffect(() => {
    fetch(endpoint, { cache: "no-store" })
      .then((r) => {
        if (!r.ok) throw Error("Register unavailable");
        return r.json();
      })
      .then(setD)
      .catch((e) => setMessage(e.message));
  }, []);
  const row = d?.rows.find((r) => r.id === selected),
    src = d?.sources.find((s) => s.id === source);
  async function save() {
    if (!src || !row) return;
    setBusy(true);
    try {
      const r = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requirementId: row.id,
          sourceId: src.id,
          sha256: src.sha256,
          version: src.version,
          locator,
          excerpt,
          note,
          status,
        }),
      });
      if (!r.ok) throw Error((await r.json()).error);
      await load();
      setMessage("Clause review recorded.");
      setExcerpt("");
      setNote("");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Review failed");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="space-y-5">
      <header className="rounded-xl bg-teal-950 p-6 text-white">
        <h1 className="text-2xl font-bold">Clause assurance register</h1>
        <p className="mt-2 text-sm">
          Separate source-text comparisons from accountable, edition-specific internal validation.
          Catalogue guidance is not a statutory requirement.
        </p>
      </header>
      {message && <p role="status">{message}</p>}
      {d && (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {["validated", "text-compared", "unverified", "source-review-required"].map((s) => (
              <div className="rounded border p-3" key={s}>
                {s}
                <p className="text-2xl font-bold">{d.rows.filter((r) => r.status === s).length}</p>
              </div>
            ))}
          </div>
          <input
            aria-label="Search clauses"
            className={field}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search clause, document or title"
          />
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="max-h-[70vh] space-y-2 overflow-auto">
              {d.rows
                .filter((r) =>
                  (r.title + " " + r.document + " " + r.clause)
                    .toLowerCase()
                    .includes(q.toLowerCase()),
                )
                .map((r) => (
                  <button
                    key={r.id}
                    className="block w-full rounded border p-3 text-left text-sm"
                    onClick={() => {
                      setSelected(r.id);
                      setSource(r.candidate?.sourceId ?? "");
                      setLocator(r.candidate ? "PDF page " + r.candidate.page : "");
                      setExcerpt("");
                      setNote("");
                    }}
                  >
                    <strong>{r.title}</strong>
                    <p>
                      {r.document} · {r.clause} · {r.kind}
                    </p>
                    <p>{r.status}</p>
                  </button>
                ))}
            </div>
            <section className="space-y-3 rounded border p-4">
              {row && (
                <>
                  <h2 className="font-bold">{row.title}</h2>
                  {row.candidate && (
                    <p>
                      Text comparison: PDF page {row.candidate.page} — {row.candidate.finding}
                    </p>
                  )}
                  {row.review && (
                    <p>
                      Previous review: {row.review.version} · {row.review.locator} ·{" "}
                      {row.review.note}
                    </p>
                  )}
                  {d.canReview && row.kind === "REGULATORY" && (
                    <>
                      <label>
                        Reviewed primary source
                        <select
                          className={field}
                          value={source}
                          onChange={(e) => setSource(e.target.value)}
                        >
                          <option value="">Select source</option>
                          {d.sources.map((s) => (
                            <option disabled={!s.reviewed} key={s.id} value={s.id}>
                              {s.title} · {s.reviewed ? s.version : "Review source first"}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Locator (PDF page N)
                        <input
                          className={field}
                          value={locator}
                          onChange={(e) => setLocator(e.target.value)}
                        />
                      </label>
                      <label>
                        Exact supporting excerpt
                        <textarea
                          className={field}
                          value={excerpt}
                          onChange={(e) => setExcerpt(e.target.value)}
                          rows={4}
                        />
                      </label>
                      <label>
                        Decision
                        <select
                          className={field}
                          value={status}
                          onChange={(e) => setStatus(e.target.value)}
                        >
                          {["validated", "needs-correction", "not-applicable"].map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Applicability, amendment check and rationale
                        <textarea
                          className={field}
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          rows={4}
                        />
                      </label>
                      <button
                        className="rounded bg-teal-700 px-3 py-2 text-white disabled:opacity-40"
                        disabled={busy || !src?.reviewed || !excerpt.trim() || !note.trim()}
                        onClick={save}
                      >
                        Record clause review
                      </button>
                    </>
                  )}
                </>
              )}
            </section>
          </div>
        </>
      )}
    </main>
  );
}
