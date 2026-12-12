"use client";
import { useEffect, useState } from "react";
import type { ReviewDecision } from "@/lib/domain/azkar-evidence-review";
type Progress = {
  accepted: number;
  excluded: number;
  changes: number;
  pending: number;
  highPriorityOpen: number;
  total: number;
  score: number;
  complete: boolean;
};
type Item = {
  id: string;
  ownerId: string;
  reviewerId: string;
  applicant: string;
  premises: string;
  revision: number;
  current: boolean;
  progress: Progress;
  canDecide: boolean;
  version: number;
};
type Row = {
  id: string;
  title: string;
  reference: string;
  priority: string;
  check: { status: string; source: string; evidence: string; action: string };
  files: { id: string; name: string; sha256: string }[];
};
type Detail = Item & { rows: Row[]; decisions: Record<string, ReviewDecision> };
type Board = {
  actor: string;
  reviewers: { id: string; name: string; role: string }[];
  reviews: Item[];
};
const button = "rounded-lg border px-3 py-2 text-sm disabled:opacity-40",
  field = "w-full rounded-lg border bg-transparent p-2 text-sm";
export function EvidenceReviewDesk({
  initialCase,
  revision,
}: {
  initialCase: string;
  revision: number;
}) {
  const [board, setBoard] = useState<Board | null>(null),
    [detail, setDetail] = useState<Detail | null>(null),
    [reviewer, setReviewer] = useState(""),
    [rowId, setRow] = useState(""),
    [note, setNote] = useState(""),
    [filter, setFilter] = useState(""),
    [busy, setBusy] = useState(false),
    [msg, setMsg] = useState("");
  async function refresh() {
    const r = await fetch("/api/azkar/evidence-review", { cache: "no-store" });
    if (!r.ok) throw Error("Unable to load review queue");
    setBoard(await r.json());
  }
  useEffect(() => {
    let live = true;
    fetch("/api/azkar/evidence-review", { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw Error("Unable to load reviews");
        return r.json();
      })
      .then((x) => {
        if (live) setBoard(x);
      })
      .catch((e) => {
        if (live) setMsg(e.message);
      });
    return () => {
      live = false;
    };
  }, []);
  async function open(id: string) {
    const r = await fetch("/api/azkar/evidence-review?id=" + encodeURIComponent(id), {
      cache: "no-store",
    });
    if (!r.ok) throw Error("Unable to open review");
    const x = await r.json();
    setDetail(x);
    setRow(x.rows.find((r: Row) => !x.decisions[r.id])?.id ?? x.rows[0]?.id ?? "");
    setNote("");
  }
  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setMsg("");
    try {
      await fn();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Request failed");
    } finally {
      setBusy(false);
    }
  }
  async function assign() {
    const r = await fetch("/api/azkar/evidence-review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ caseId: initialCase, revision, reviewerId: reviewer }),
    });
    const x = await r.json();
    if (!r.ok) throw Error(x.error);
    await refresh();
    await open(x.id);
  }
  async function decide(status: ReviewDecision["status"]) {
    if (!detail) return;
    const r = await fetch("/api/azkar/evidence-review?id=" + encodeURIComponent(detail.id), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requirementId: rowId, status, note, version: detail.version }),
    });
    const x = await r.json();
    if (!r.ok) throw Error(x.error);
    setDetail(x);
    setNote("");
    await refresh();
  }
  const row = detail?.rows.find((r) => r.id === rowId);
  return (
    <main className="mx-auto max-w-6xl space-y-5">
      <header className="rounded-2xl bg-teal-950 p-6 text-white">
        <p className="text-xs tracking-widest text-teal-200">AZKAR / ASSURANCE</p>
        <h1 className="mt-2 text-3xl font-bold">Independent evidence review</h1>
        <p className="mt-2 text-sm">
          Review the exact saved assessment, inspect supporting files and record independent
          decisions. Changes to the assessment or attachments require a new review.
        </p>
      </header>
      {msg && (
        <p role="alert" className="rounded-lg border p-3">
          {msg}
        </p>
      )}
      {board && initialCase && revision > 0 && (
        <section className="space-y-2 rounded-xl border p-4">
          <h2 className="font-semibold">Assign assessment revision {revision}</h2>
          <label className="block text-sm">
            Independent reviewer
            <select
              className={field}
              value={reviewer}
              onChange={(e) => setReviewer(e.target.value)}
            >
              <option value="">Select authorized reviewer</option>
              {board.reviewers.map((r) => (
                <option value={r.id} key={r.id}>
                  {r.name} · {r.role}
                </option>
              ))}
            </select>
          </label>
          <button
            className="rounded-lg bg-teal-700 px-4 py-2 text-white disabled:opacity-40"
            disabled={!reviewer || busy}
            onClick={() => run(assign)}
          >
            Request review
          </button>
        </section>
      )}
      <div className="grid gap-4 lg:grid-cols-[290px_1fr]">
        <aside className="space-y-2 rounded-xl border p-4">
          <h2 className="font-semibold">Review queue</h2>
          {board?.reviews.map((r) => (
            <button
              disabled={busy}
              key={r.id}
              onClick={() => run(() => open(r.id))}
              className="block w-full rounded-lg border p-3 text-left text-sm"
            >
              <strong>{r.applicant || "Application"}</strong>
              <p>
                {r.premises} · Revision {r.revision}
              </p>
              <p className="text-xs">
                {r.current
                  ? r.progress.complete
                    ? "Review complete"
                    : r.progress.accepted + " accepted / " + r.progress.total
                  : "Changed since review"}{" "}
                · {r.ownerId === board.actor ? "Requested" : "Assigned"}
              </p>
            </button>
          ))}
          {board && !board.reviews.length && <p className="text-sm">No review requests yet.</p>}
        </aside>
        <section className="min-w-0 space-y-4 rounded-xl border p-5">
          {!detail ? (
            <p>Select a review to inspect the assessment.</p>
          ) : (
            <>
              <h2 className="text-xl font-semibold">{detail.applicant || "Application review"}</h2>
              <p className="text-sm">
                Revision {detail.revision} ·{" "}
                {detail.current ? "Current version" : "Superseded assessment or attachment set"}
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  ["Accepted", detail.progress.accepted],
                  ["Excluded", detail.progress.excluded],
                  ["Pending", detail.progress.pending],
                  ["High-priority open", detail.progress.highPriorityOpen],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-lg border p-3">
                    <p className="text-xs">{k}</p>
                    <strong className="text-xl">{v}</strong>
                  </div>
                ))}
              </div>
              <p className="text-sm">
                {detail.progress.complete
                  ? "Independent review complete for this revision."
                  : "Independent review incomplete."}{" "}
                · {detail.progress.changes} require changes. Priority is AZKAR working guidance, not
                an official finding classification.
              </p>
              <label className="block text-sm">
                Find requirement
                <input
                  className={field}
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                />
              </label>
              <label className="block text-sm">
                Requirement
                <select
                  className={field}
                  value={rowId}
                  onChange={(e) => {
                    setRow(e.target.value);
                    setNote("");
                  }}
                >
                  {detail.rows
                    .filter(
                      (r) =>
                        r.id === rowId ||
                        (r.title + " " + r.reference + " " + r.id)
                          .toLowerCase()
                          .includes(filter.toLowerCase()),
                    )
                    .map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.id} · {r.title} · {detail.decisions[r.id]?.status ?? "pending"}
                      </option>
                    ))}
                </select>
              </label>
              {row && (
                <div className="space-y-3 rounded-lg border p-4">
                  <h3 className="font-semibold">{row.title}</h3>
                  <p className="text-xs">
                    {row.reference} · {row.priority} priority
                  </p>
                  <p>
                    <strong>Applicant response:</strong> {row.check.status}
                  </p>
                  <p className="whitespace-pre-wrap text-sm">
                    <strong>Source:</strong> {row.check.source || "Not recorded"}
                  </p>
                  <p className="whitespace-pre-wrap text-sm">
                    <strong>Evidence:</strong> {row.check.evidence || "Not recorded"}
                  </p>
                  <p className="whitespace-pre-wrap text-sm">
                    <strong>Action / rationale:</strong> {row.check.action || "Not recorded"}
                  </p>
                  <h4 className="font-medium">Supporting files</h4>
                  {row.files.map((f) => (
                    <div key={f.id} className="text-sm">
                      <a
                        className="underline"
                        href={
                          "/api/azkar/evidence-review?id=" +
                          detail.id +
                          "&file=" +
                          encodeURIComponent(f.id)
                        }
                      >
                        {f.name}
                      </a>
                      <p className="break-all text-xs">{f.sha256}</p>
                    </div>
                  ))}
                  {!row.files.length && (
                    <p className="text-sm">No attachment for this requirement.</p>
                  )}
                  {detail.decisions[row.id] && (
                    <p className="rounded border p-2 text-sm">
                      {detail.decisions[row.id].status}: {detail.decisions[row.id].note}
                    </p>
                  )}
                  {detail.canDecide && (
                    <>
                      <label className="block text-sm">
                        Review finding and rationale
                        <textarea
                          className={field}
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          rows={4}
                          maxLength={4000}
                        />
                      </label>
                      <div className="flex flex-wrap gap-2">
                        <button
                          className={button}
                          disabled={
                            busy ||
                            !note.trim() ||
                            row.check.status !== "verified" ||
                            !row.files.length ||
                            !row.check.source ||
                            !row.check.evidence
                          }
                          onClick={() => run(() => decide("accepted"))}
                        >
                          Accept evidence
                        </button>
                        <button
                          className={button}
                          disabled={
                            busy ||
                            !note.trim() ||
                            row.check.status !== "not-applicable" ||
                            !row.check.source ||
                            !row.check.action
                          }
                          onClick={() => run(() => decide("excluded"))}
                        >
                          Accept exclusion
                        </button>
                        <button
                          className={button}
                          disabled={busy || !note.trim()}
                          onClick={() => run(() => decide("changes-required"))}
                        >
                          Request changes
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}
