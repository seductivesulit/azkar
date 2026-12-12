"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { SourceReader } from "./source-reader";
import { SourceInventory } from "./source-inventory";
type Review = {
  licenseNote?: string | null;
  id: string;
  status: string;
  version: string;
  effectiveDate: string;
  scope: string;
  note: string;
  createdAt: string;
};
type Source = {
  id: string;
  title: string;
  kind: string;
  url: string;
  sha256: string;
  bytes: number;
  ingestedAt: string;
  reviewStatus: string;
  changed: boolean;
  edition?: string;
  quality?: string;
  note?: string;
  origin?: string;
  facsimile?: string;
  facsimileSha256?: string;
  facsimilePages?: number;
  pageCoverageVerified?: boolean;
  review: Review | null;
  history: Review[];
};
type Publisher = {
  id: string;
  title: string;
  kind: string;
  version: string;
  listedDate: string;
  publisher: string;
  url: string;
  note: string;
  researchDate: string;
};
type Data = {
  publishers: Publisher[];
  sources: Source[];
  canReview: boolean;
  originalAccess: boolean;
};
const field = "w-full rounded-lg border bg-transparent p-2 text-sm";
export function RegulatoryDesk() {
  const [data, setData] = useState<Data | null>(null),
    [selected, setSelected] = useState(""),
    [line, setLine] = useState<number | undefined>(),
    [query, setQuery] = useState(""),
    [kind, setKind] = useState("all"),
    [status, setStatus] = useState("reviewed"),
    [version, setVersion] = useState(""),
    [effectiveDate, setEffectiveDate] = useState(""),
    [scope, setScope] = useState(""),
    [note, setNote] = useState(""),
    [licenseConfirmed, setLicenseConfirmed] = useState(false),
    [licenseNote, setLicenseNote] = useState(""),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  useEffect(() => {
    let active = true;
    fetch("/api/azkar/regulatory", { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw Error("Unable to load regulatory register");
        return r.json();
      })
      .then((x) => {
        if (active) {
          setData(x);
          const id = new URLSearchParams(window.location.search).get("source");
          if (id && x.sources.some((s: Source) => s.id === id)) {
            setSelected(id);
            const n = Number(new URLSearchParams(window.location.search).get("line"));
            if (Number.isInteger(n) && n > 0) setLine(n);
          }
        }
      })
      .catch((e) => {
        if (active) setMessage(e.message);
      });
    return () => {
      active = false;
    };
  }, []);
  const source = data?.sources.find((s) => s.id === selected);
  function select(s: Source) {
    setLine(undefined);
    setSelected(s.id);
    setStatus("reviewed");
    setVersion(s.review?.version ?? "");
    setEffectiveDate(s.review?.effectiveDate ?? "");
    setScope("");
    setNote("");
    setLicenseConfirmed(false);
    setLicenseNote("");
  }
  async function save() {
    if (!source) return;
    setBusy(true);
    setMessage("");
    try {
      const r = await fetch("/api/azkar/regulatory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceId: source.id,
          sha256: source.sha256,
          status,
          version,
          effectiveDate,
          scope,
          note,
          licenseConfirmed,
          licenseNote,
        }),
      });
      if (!r.ok) throw Error((await r.json()).error);
      const next = await fetch("/api/azkar/regulatory", { cache: "no-store" });
      if (!next.ok) throw Error("Review saved but refresh failed");
      setData(await next.json());
      setNote("");
      setMessage("Review recorded against the exact source digest.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Review failed");
    } finally {
      setBusy(false);
    }
  }
  const q = query.toLowerCase();
  return (
    <main className="mx-auto max-w-6xl space-y-5">
      <header className="rounded-2xl bg-teal-950 p-6 text-white">
        <p className="text-xs tracking-widest text-teal-200">AZKAR / REGULATORY INTELLIGENCE</p>
        <h1 className="mt-2 text-3xl font-bold">Regulatory source & version register</h1>
        <p className="mt-2 text-sm">
          Publisher references, local source fingerprints, effective dates and accountable internal
          reviews.
        </p>
        <Link
          href="/knowledge"
          className="mt-4 inline-block rounded-lg border border-white/30 px-3 py-2 text-sm"
        >
          Search full knowledge library
        </Link>
      </header>
      {message && (
        <p role="status" className="rounded border p-3">
          {message}
        </p>
      )}
      {!data ? (
        <p>Loading register…</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              ["Publisher references", data.publishers.length],
              ["Local sources", data.sources.length],
              ["Reviewed copies", data.sources.filter((s) => s.reviewStatus === "reviewed").length],
              ["Changed copies", data.sources.filter((s) => s.changed).length],
            ].map(([k, v]) => (
              <div className="rounded-xl border p-4" key={k}>
                <p className="text-sm">{k}</p>
                <strong className="text-2xl">{v}</strong>
              </div>
            ))}
          </div>
          <label className="block text-sm">
            Search register
            <input
              className={field}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search standard, circular, source or publisher"
            />
          </label>
          <label className="block text-sm">
            Source category
            <select className={field} value={kind} onChange={(e) => setKind(e.target.value)}>
              <option value="all">All categories</option>
              {[...new Set(data.sources.map((s) => s.kind))].sort().map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          <section className="space-y-3 rounded-xl border p-5">
            <h2 className="text-lg font-semibold">Official publisher discovery register</h2>
            <p className="text-sm">
              Publisher listings establish document identity, not complete clause verification. A
              listing date is not an effective date.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="p-2">Document</th>
                    <th className="p-2">Version</th>
                    <th className="p-2">Publisher / listed date</th>
                    <th className="p-2">Review note</th>
                  </tr>
                </thead>
                <tbody>
                  {data.publishers
                    .filter((p) =>
                      (p.title + " " + p.version + " " + p.publisher + " " + p.kind)
                        .toLowerCase()
                        .includes(q),
                    )
                    .map((p) => (
                      <tr className="border-b align-top" key={p.id}>
                        <td className="p-2">
                          <a
                            href={p.url}
                            target="_blank"
                            rel="noreferrer"
                            className="font-medium underline"
                          >
                            {p.title}
                          </a>
                          <p className="text-xs">{p.kind}</p>
                        </td>
                        <td className="p-2">{p.version}</td>
                        <td className="p-2">
                          {p.publisher}
                          <p>{p.listedDate || "Not recorded"}</p>
                        </td>
                        <td className="p-2">{p.note}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>
          <section className="grid gap-4 lg:grid-cols-2">
            <div className="max-h-[75vh] overflow-auto space-y-2 rounded-xl border p-4">
              <h2 className="font-semibold">Local knowledge sources</h2>
              {data.sources
                .filter(
                  (s) =>
                    (kind === "all" || s.kind === kind) &&
                    (s.title + " " + s.kind + " " + (s.edition ?? "") + " " + (s.origin ?? ""))
                      .toLowerCase()
                      .includes(q),
                )
                .map((s) => (
                  <button
                    key={s.id}
                    disabled={busy}
                    onClick={() => select(s)}
                    className={
                      "w-full rounded-lg border p-3 text-left " +
                      (selected === s.id ? "border-teal-600" : "")
                    }
                  >
                    <strong>{s.title}</strong>
                    <p className="text-xs">
                      {s.kind} · {s.reviewStatus}
                      {s.changed ? " · source changed" : ""}
                    </p>
                  </button>
                ))}
            </div>
            <div className="space-y-3 rounded-xl border p-4">
              {!source ? (
                <p>Choose a local source to inspect its version and reviews.</p>
              ) : (
                <>
                  <h2 className="font-semibold">{source.title}</h2>
                  <p className="text-xs break-all">SHA-256: {source.sha256}</p>
                  <p className="text-sm">
                    Status: {source.reviewStatus} · {source.bytes} bytes
                  </p>
                  {source.changed && (
                    <p className="text-sm text-amber-700">
                      This version differs from the previously reviewed copy.
                    </p>
                  )}
                  {data.canReview && (
                    <>
                      <label className="block text-sm">
                        Review state
                        <select
                          className={field}
                          value={status}
                          onChange={(e) => setStatus(e.target.value)}
                        >
                          {["reviewed", "needs-revision", "superseded", "pending-review"].map(
                            (s) => (
                              <option key={s}>{s}</option>
                            ),
                          )}
                        </select>
                      </label>
                      <label className="block text-sm">
                        Version / edition
                        <input
                          className={field}
                          maxLength={160}
                          value={version}
                          onChange={(e) => setVersion(e.target.value)}
                        />
                      </label>
                      <label className="block text-sm">
                        Verified effective date (if known)
                        <input
                          className={field}
                          type="date"
                          value={effectiveDate}
                          onChange={(e) => setEffectiveDate(e.target.value)}
                        />
                      </label>
                      <label className="block text-sm">
                        Reviewed scope and applicability
                        <textarea
                          className={field}
                          rows={3}
                          maxLength={4000}
                          value={scope}
                          onChange={(e) => setScope(e.target.value)}
                        />
                      </label>
                      <label className="block text-sm">
                        Review rationale / supporting primary reference
                        <textarea
                          className={field}
                          rows={3}
                          maxLength={4000}
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                        />
                      </label>
                      {source.kind === "standard-review" && status === "reviewed" && (
                        <section className="space-y-2 rounded-xl border border-tq-ln bg-tq-sub p-3">
                          <p className="font-semibold text-sm">Standard-copy authorization</p>
                          <label className="flex gap-2 text-sm">
                            <input
                              type="checkbox"
                              checked={licenseConfirmed}
                              onChange={(e) => setLicenseConfirmed(e.target.checked)}
                            />
                            I have confirmed authorized use, completeness and applicable edition
                            against the original standard.
                          </label>
                          <label className="block text-sm">
                            License / authorization reference
                            <textarea
                              className={field}
                              value={licenseNote}
                              onChange={(e) => setLicenseNote(e.target.value)}
                              maxLength={4000}
                              rows={3}
                            />
                          </label>
                        </section>
                      )}
                      <button
                        disabled={
                          busy ||
                          (source.kind === "standard-review" &&
                            status === "reviewed" &&
                            (!licenseConfirmed || !licenseNote.trim())) ||
                          !scope.trim() ||
                          !note.trim() ||
                          (status === "reviewed" && !version.trim())
                        }
                        className="rounded-lg bg-teal-700 px-4 py-2 text-white disabled:opacity-40"
                        onClick={save}
                      >
                        Record internal review
                      </button>
                    </>
                  )}
                  <p className="text-xs">
                    Internal review is an accountable record, not approval by the issuing authority.
                  </p>
                  <h3 className="font-semibold">Review history</h3>
                  {source.history.map((r) => (
                    <div className="border-t pt-2 text-sm" key={r.id}>
                      <strong>
                        {r.status} · {r.version || "Version not set"}
                      </strong>
                      <p className="text-xs">
                        {r.createdAt} · Effective {r.effectiveDate || "not recorded"}
                      </p>
                      <p>{r.scope}</p>
                      <p>{r.note}</p>
                      {r.licenseNote && (
                        <p className="text-xs">Authorized-copy reference: {r.licenseNote}</p>
                      )}
                    </div>
                  ))}
                </>
              )}
            </div>
          </section>
        </>
      )}
      {source && (
        <>
          <div className="rounded-xl border p-4 text-sm">
            <strong>{source.title}</strong>
            <p>
              {source.edition || "Edition not recorded"} · {source.quality || source.kind}
            </p>
            {source.note && <p>{source.note}</p>}
            <p className="break-all text-xs text-tq-mut">Extract: {source.origin}</p>
            {source.facsimile && (
              <div className="mt-3 space-y-1 border-t border-tq-ln pt-3">
                <p className="break-all text-xs text-tq-mut">Original: {source.facsimile}</p>
                {source.facsimilePages !== undefined && (
                  <p>
                    {source.facsimilePages} original PDF pages ·{" "}
                    {source.pageCoverageVerified
                      ? "Page markers matched"
                      : "Page boundaries not verified"}
                  </p>
                )}
                {data?.canReview &&
                  data.originalAccess &&
                  source.facsimileSha256 &&
                  source.facsimile.toLowerCase().endsWith(".pdf") && (
                    <Link
                      href={"/api/azkar/source-original?sha256=" + source.facsimileSha256}
                      prefetch={false}
                      download
                      className="underline text-tq-ok"
                    >
                      Download original PDF (authorized workspace)
                    </Link>
                  )}
              </div>
            )}
          </div>
          <SourceReader key={source.id + ":" + (line ?? 0)} id={source.id} startLine={line} />
        </>
      )}
      {data?.canReview && <SourceInventory />}
    </main>
  );
}
