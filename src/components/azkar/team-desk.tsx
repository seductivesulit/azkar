"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
type Task = {
  id: string;
  title: string;
  category: string;
  ownerId: string;
  reviewerId: string;
  priority: string;
  dueDate: string;
  dependencyId: string;
  status: string;
  revision: number;
  evidenceId: string;
  evidenceNote: string;
  reviewNote: string;
};
type Board = {
  tasks: Task[];
  members: { id: string; name: string; role: string; department: string | null }[];
  documents: {
    id: string;
    name: string | null;
    fileName: string | null;
    approvalStatus: string | null;
  }[];
  actor: string;
  canAssign: boolean;
  canReview: boolean;
  categories: string[];
};
type Alert = { kind: string; id: string; title: string; due: string; status: string; href: string };
type Event = { id: string; actorId: string; action: string; note: string; createdAt: string };
const field = "w-full rounded-lg border bg-transparent p-2 text-sm",
  button = "rounded-lg border px-3 py-2 text-sm disabled:opacity-40";
export function TeamDesk() {
  const [board, setBoard] = useState<Board | null>(null),
    [alerts, setAlerts] = useState<Alert[]>([]),
    [selected, setSelected] = useState(""),
    [history, setHistory] = useState<Event[]>([]),
    [title, setTitle] = useState(""),
    [category, setCategory] = useState("General"),
    [ownerId, setOwner] = useState(""),
    [reviewerId, setReviewer] = useState(""),
    [priority, setPriority] = useState("normal"),
    [dueDate, setDue] = useState(""),
    [dependencyId, setDependency] = useState(""),
    [evidenceId, setEvidence] = useState(""),
    [evidenceNote, setEvidenceNote] = useState(""),
    [note, setNote] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const task = board?.tasks.find((t) => t.id === selected),
    today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kuala_Lumpur",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  async function refresh() {
    const [r, a] = await Promise.all([
      fetch("/api/azkar/team", { cache: "no-store" }),
      fetch("/api/azkar/team?maintenance=1", { cache: "no-store" }),
    ]);
    if (!r.ok || !a.ok) throw Error("Unable to load collaboration workspace");
    setBoard(await r.json());
    setAlerts(await a.json());
  }
  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/azkar/team", { cache: "no-store" }),
      fetch("/api/azkar/team?maintenance=1", { cache: "no-store" }),
    ])
      .then(async ([r, a]) => {
        if (!r.ok || !a.ok) throw Error("Unable to load workspace");
        return [await r.json(), await a.json()];
      })
      .then(([r, a]) => {
        if (active) {
          setBoard(r);
          setAlerts(a);
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, []);
  async function open(t: Task) {
    setSelected(t.id);
    setEvidence(t.evidenceId);
    setEvidenceNote(t.evidenceNote);
    setNote("");
    setHistory([]);
    try {
      const r = await fetch("/api/azkar/team?id=" + encodeURIComponent(t.id), {
        cache: "no-store",
      });
      if (r.ok) setHistory(await r.json());
    } catch {
      setError("Unable to load task history");
    }
  }
  async function submit(id: string | undefined, body: object) {
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/azkar/team" + (id ? "?id=" + encodeURIComponent(id) : ""), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await r.json();
      if (!r.ok) throw Error(data.error);
      if (!id) {
        setTitle("");
        setDue("");
        setDependency("");
      }
      await refresh();
      await open(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed");
    } finally {
      setBusy(false);
    }
  }
  const name = (id: string) => board?.members.find((m) => m.id === id)?.name ?? "Member";
  return (
    <main className="mx-auto max-w-6xl space-y-5">
      <header className="rounded-2xl bg-teal-950 p-6 text-white">
        <p className="text-xs tracking-widest text-teal-200">AZKAR / CONTINUOUS COMPLIANCE</p>
        <h1 className="mt-2 text-3xl font-bold">Team compliance & maintenance</h1>
        <p className="mt-2 text-sm">
          Assign work, verify supporting evidence, track decisions and anticipate renewal and review
          deadlines.
        </p>
      </header>
      {error && (
        <p role="alert" className="rounded border border-red-500/40 p-3">
          {error}
        </p>
      )}
      {!board ? (
        <p>Loading workspace…</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              [
                "Open tasks",
                board.tasks.filter((t) => t.status === "open" || t.status === "changes-required")
                  .length,
              ],
              ["Awaiting review", board.tasks.filter((t) => t.status === "submitted").length],
              ["Approved", board.tasks.filter((t) => t.status === "approved").length],
              ["Maintenance alerts", alerts.length],
            ].map(([label, n]) => (
              <div className="rounded-xl border p-4" key={label}>
                <p className="text-sm">{label}</p>
                <strong className="text-2xl">{n}</strong>
              </div>
            ))}
          </div>
          {board.canAssign && (
            <details className="rounded-xl border p-4">
              <summary className="font-semibold cursor-pointer">Assign new compliance task</summary>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label>
                  Task title
                  <input
                    className={field}
                    value={title}
                    maxLength={240}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </label>
                <label>
                  Category
                  <select
                    className={field}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {board.categories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Assignee
                  <select
                    className={field}
                    value={ownerId}
                    onChange={(e) => setOwner(e.target.value)}
                  >
                    <option value="">Select</option>
                    {board.members.map((m) => (
                      <option value={m.id} key={m.id}>
                        {m.name} · {m.role}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Independent reviewer
                  <select
                    className={field}
                    value={reviewerId}
                    onChange={(e) => setReviewer(e.target.value)}
                  >
                    <option value="">Select</option>
                    {board.members
                      .filter(
                        (m) =>
                          m.id !== ownerId && ["ADMIN", "SUPER_ADMIN", "AUDITOR"].includes(m.role),
                      )
                      .map((m) => (
                        <option value={m.id} key={m.id}>
                          {m.name} · {m.role}
                        </option>
                      ))}
                  </select>
                </label>
                <label>
                  Priority
                  <select
                    className={field}
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                  >
                    {["critical", "high", "normal", "low"].map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Due date
                  <input
                    type="date"
                    className={field}
                    value={dueDate}
                    onChange={(e) => setDue(e.target.value)}
                  />
                </label>
                <label>
                  Prerequisite
                  <select
                    className={field}
                    value={dependencyId}
                    onChange={(e) => setDependency(e.target.value)}
                  >
                    <option value="">None</option>
                    {board.tasks.map((t) => (
                      <option value={t.id} key={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  disabled={
                    busy ||
                    !title.trim() ||
                    !ownerId ||
                    !reviewerId ||
                    ownerId === reviewerId ||
                    !dueDate
                  }
                  className="self-end rounded-lg bg-teal-700 p-2 text-white disabled:opacity-40"
                  onClick={() =>
                    submit(undefined, {
                      title,
                      category,
                      ownerId,
                      reviewerId,
                      priority,
                      dueDate,
                      dependencyId,
                    })
                  }
                >
                  Assign task
                </button>
              </div>
            </details>
          )}
          <section className="grid gap-4 lg:grid-cols-[1fr_1fr]">
            <div className="space-y-2 rounded-xl border p-4">
              <h2 className="font-semibold">Assigned work</h2>
              {!board.tasks.length && <p className="text-sm">No visible tasks.</p>}
              {board.tasks.map((t) => (
                <button
                  disabled={busy}
                  key={t.id}
                  onClick={() => open(t)}
                  className={
                    "w-full rounded-lg border p-3 text-left text-sm " +
                    (t.id === selected ? "border-teal-600" : "")
                  }
                >
                  <strong>{t.title}</strong>
                  <p className="text-xs">
                    {t.category} · {t.priority} · {t.status}
                  </p>
                  <p className="text-xs">
                    {name(t.ownerId)} · due {t.dueDate}
                    {t.status !== "approved" && t.dueDate < today ? " · overdue" : ""}
                  </p>
                </button>
              ))}
            </div>
            <div className="space-y-3 rounded-xl border p-4">
              {!task ? (
                <p>Select a task to view its evidence and history.</p>
              ) : (
                <>
                  <h2 className="text-lg font-semibold">{task.title}</h2>
                  <p className="text-sm">
                    Assignee: {name(task.ownerId)} · Reviewer: {name(task.reviewerId)}
                  </p>
                  <p className="text-sm">
                    State: {task.status} · Revision {task.revision}
                  </p>
                  {task.dependencyId && (
                    <p className="text-sm">
                      Prerequisite:{" "}
                      {board.tasks.find((t) => t.id === task.dependencyId)?.title ??
                        "Assigned prerequisite"}
                    </p>
                  )}
                  {task.ownerId === board.actor &&
                    ["open", "changes-required"].includes(task.status) && (
                      <>
                        <label>
                          Supporting document
                          <select
                            className={field}
                            value={evidenceId}
                            onChange={(e) => setEvidence(e.target.value)}
                          >
                            <option value="">Select existing evidence</option>
                            {board.documents.map((d) => (
                              <option key={d.id} value={d.id}>
                                {d.name || d.fileName || d.id} · {d.approvalStatus ?? "pending"}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label>
                          Implementation and evidence notes
                          <textarea
                            rows={3}
                            className={field}
                            value={evidenceNote}
                            maxLength={4000}
                            onChange={(e) => setEvidenceNote(e.target.value)}
                          />
                        </label>
                        <button
                          className={button}
                          disabled={busy || !evidenceId || !evidenceNote.trim()}
                          onClick={() =>
                            submit(task.id, {
                              action: "submit",
                              revision: task.revision,
                              evidenceId,
                              evidenceNote,
                            })
                          }
                        >
                          Submit for review
                        </button>
                      </>
                    )}
                  {task.evidenceNote && (
                    <p className="rounded border p-3 text-sm">Evidence: {task.evidenceNote}</p>
                  )}
                  {task.reviewNote && <p className="text-sm">Review: {task.reviewNote}</p>}
                  <label className="block text-sm">
                    Comment / review rationale
                    <textarea
                      className={field}
                      rows={3}
                      value={note}
                      maxLength={4000}
                      onChange={(e) => setNote(e.target.value)}
                    />
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      className={button}
                      disabled={busy || !note.trim()}
                      onClick={() => submit(task.id, { action: "comment", note })}
                    >
                      Add comment
                    </button>
                    {task.status === "submitted" &&
                      task.reviewerId === board.actor &&
                      board.canReview && (
                        <>
                          <button
                            disabled={busy || !note.trim()}
                            className={button}
                            onClick={() =>
                              submit(task.id, { action: "approve", revision: task.revision, note })
                            }
                          >
                            Approve evidence
                          </button>
                          <button
                            disabled={busy || !note.trim()}
                            className={button}
                            onClick={() =>
                              submit(task.id, { action: "reject", revision: task.revision, note })
                            }
                          >
                            Request changes
                          </button>
                        </>
                      )}
                    {task.status === "approved" && board.canAssign && (
                      <button
                        className={button}
                        disabled={busy || !note.trim()}
                        onClick={() =>
                          submit(task.id, { action: "reopen", revision: task.revision, note })
                        }
                      >
                        Reopen
                      </button>
                    )}
                  </div>
                  <h3 className="font-semibold">Decision history</h3>
                  {history.map((e) => (
                    <div className="border-t pt-2 text-sm" key={e.id}>
                      <strong>
                        {e.action} · {name(e.actorId)}
                      </strong>
                      <p className="text-xs">{e.createdAt}</p>
                      <p>{e.note}</p>
                    </div>
                  ))}
                </>
              )}
            </div>
          </section>
          <section className="space-y-3 rounded-xl border p-4">
            <h2 className="text-lg font-semibold">Continuous compliance calendar</h2>
            <p className="text-sm">
              Recorded deadlines in the next 90 days, overdue records and unverified materials.
              Dates are from existing records, not automatically inferred statutory deadlines.
            </p>
            <div className="overflow-x-auto">
              <table className="min-w-[540px] w-full text-sm text-left">
                <thead>
                  <tr className="border-b">
                    <th className="p-2">Action</th>
                    <th className="p-2">Record</th>
                    <th className="p-2">Due</th>
                    <th className="p-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {alerts.map((a, i) => (
                    <tr key={a.kind + a.id + i} className="border-b">
                      <td className="p-2">{a.kind}</td>
                      <td className="p-2">
                        <Link href={a.href} className="underline">
                          {a.title}
                        </Link>
                      </td>
                      <td className="p-2">
                        {a.due || "Review required"}
                        {a.due && a.due < today ? " · overdue" : ""}
                      </td>
                      <td className="p-2">{a.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!alerts.length && <p>No matching records in the current window.</p>}
          </section>
        </>
      )}
    </main>
  );
}
