"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { visibleNavGroups } from "@/config/navigation";
type Task = {
  id: string;
  title: string;
  dueDate: string;
  priority: string;
  status: string;
  cadence?: string;
  nextTaskId?: string | null;
};
type Case = {
  id: string;
  title: string;
  mode: string;
  applicant: string;
  scheme: string;
  revision: number;
  reviewDueDate: string;
  score: number;
  gaps: number;
  pending: number;
  reviewComplete: boolean;
  independentReview: {
    current: boolean;
    accepted: number;
    pending: number;
    complete: boolean;
  } | null;
  actions: { title: string; action: string }[];
};
type Data = {
  cases: Case[];
  tasks: Task[];
  summary: {
    applications: number;
    practice: number;
    gaps: number;
    pending: number;
    reviewComplete: number;
    openTasks: number;
    courseUnitsRead: number;
    courseUnits: number;
  };
};
export function CommandCentre({ role }: { role: string }) {
  const [data, setData] = useState<Data | null>(null),
    [msg, setMsg] = useState(""),
    [title, setTitle] = useState(""),
    [date, setDate] = useState(""),
    [priority, setPriority] = useState("normal"),
    [cadence, setCadence] = useState("none"),
    [busy, setBusy] = useState(false);
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kuala_Lumpur",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  async function refresh() {
    const r = await fetch("/api/azkar/command", { cache: "no-store" });
    if (!r.ok) throw Error("Unable to load command centre");
    setData(await r.json());
  }
  useEffect(() => {
    let active = true;
    fetch("/api/azkar/command", { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw Error("Unable to load command centre");
        return r.json();
      })
      .then((x) => {
        if (active) setData(x);
      })
      .catch((e) => {
        if (active) setMsg(e.message);
      });
    return () => {
      active = false;
    };
  }, []);
  async function task(method: "POST" | "PATCH", body: object) {
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch("/api/azkar/command", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!r.ok) throw Error((await r.json()).error || "Task update failed");
      if (method === "POST") {
        setTitle("");
        setDate("");
      }
      await refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Task update failed");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="mx-auto max-w-6xl space-y-5">
      <header className="azkar-premium-hero">
        <p className="text-xs tracking-widest text-teal-200">AZKAR / OPERATIONS</p>
        <h1 className="mt-2 text-3xl font-bold">Intelligent command centre</h1>
        <p className="mt-2 text-sm">
          Your assessment portfolio, compliance actions, learning progress and upcoming deadlines.
        </p>
        <p className="mt-3 text-xs text-teal-200">
          Role: {role.replaceAll("_", " ")} · Personal workspace
        </p>
      </header>
      <div className="flex flex-wrap gap-2">
        {[
          ["/knowledge", "Knowledge Explorer"],
          ["/notifications", "Notifications & Calendar"],
          ["/evidence-review", "Independent Evidence Review"],
          ["/simulator", "Mock Audit & Competency"],
          ["/team-compliance", "Team & Maintenance"],
          ["/regulatory", "Regulatory Library"],
          ["/preparation", "Preparation"],
          ["/academy", "Learning Academy"],
          ["/intelligence", "AI Intelligence"],
          ["/audits", "Internal Audit"],
          ["/has", "HAS"],
          ["/documents", "Documents"],
          ["/dashboard", "Operational Dashboard"],
        ]
          .filter(([href]) =>
            visibleNavGroups(role).some((g) => g.items.some((i) => i.href === href)),
          )
          .map(([href, label]) => (
            <Link key={href} href={href} className="azkar-chip">
              {label}
            </Link>
          ))}
      </div>
      {msg && (
        <p role="alert" className="rounded border p-3">
          {msg}
        </p>
      )}
      {!data ? (
        <p>Loading portfolio…</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              ["Application assessments", data.summary.applications],
              ["Practice assessments", data.summary.practice],
              ["Open gaps", data.summary.gaps],
              ["Pending reviews", data.summary.pending],
              ["Independent reviews complete", data.summary.reviewComplete],
              ["Open tasks", data.summary.openTasks],
              [
                "Learning units read",
                data.summary.courseUnitsRead + " / " + data.summary.courseUnits,
              ],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl border p-4">
                <p className="text-sm">{k}</p>
                <p className="mt-1 text-2xl font-bold">{v}</p>
              </div>
            ))}
          </div>
          <section className="azkar-panel">
            <h2 className="text-xl font-semibold">Progress overview</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {[
                {
                  label: "Learning progress",
                  done: data.summary.courseUnitsRead,
                  total: data.summary.courseUnits,
                  href: "/academy",
                },
                {
                  label: "Independent assessment review",
                  done: data.summary.reviewComplete,
                  total: data.summary.applications,
                  href: "/evidence-review",
                },
              ].map((x) => (
                <Link
                  key={x.label}
                  href={x.href}
                  className="rounded-xl border border-tq-ln p-4 hover:bg-tq-sub"
                >
                  <p className="text-sm font-medium">{x.label}</p>
                  <p className="mt-2 text-2xl font-semibold">
                    {x.done} / {x.total}
                  </p>
                  <div
                    role="progressbar"
                    aria-label={x.label}
                    aria-valuemin={0}
                    aria-valuemax={Math.max(1, x.total)}
                    aria-valuenow={Math.min(x.done, Math.max(1, x.total))}
                    className="mt-3 h-2.5 overflow-hidden rounded-full bg-tq-fill"
                  >
                    <div
                      className="h-full rounded-full bg-teal-600"
                      style={{ width: Math.min(100, (100 * x.done) / Math.max(1, x.total)) + "%" }}
                    />
                  </div>
                </Link>
              ))}
            </div>
          </section>
          <section className="space-y-3 rounded-xl border p-5">
            <h2 className="text-xl font-semibold">Assessment portfolio</h2>
            {!data.cases.length ? (
              <p>No saved assessments. Start in the Preparation Centre.</p>
            ) : (
              data.cases.map((c) => (
                <div key={c.mode + ":" + c.id} className="space-y-2 rounded border p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <strong>{c.title}</strong>
                      <p className="text-sm">
                        {c.applicant || "Applicant not set"} · {c.scheme || "Scheme not set"} ·{" "}
                        {c.mode}
                      </p>
                    </div>
                    <a
                      className="rounded border px-3 py-2"
                      href={"/preparation?mode=" + c.mode + "&case=" + encodeURIComponent(c.id)}
                    >
                      Open assessment
                    </a>
                  </div>
                  <p className="text-sm">
                    Self-assessment coverage {c.score}% · {c.gaps} gaps · {c.pending} pending ·
                    revision {c.revision}
                  </p>
                  {c.mode === "application" && (
                    <p className="text-sm">
                      Independent review:{" "}
                      {c.independentReview?.current
                        ? c.independentReview.complete
                          ? "complete"
                          : c.independentReview.accepted +
                            " accepted / " +
                            c.independentReview.pending +
                            " pending"
                        : c.independentReview
                          ? "superseded"
                          : "not assigned"}
                    </p>
                  )}
                  {c.reviewDueDate && (
                    <p className="text-sm">
                      Review due {c.reviewDueDate}
                      {c.reviewDueDate < today ? " · overdue" : ""}
                    </p>
                  )}
                  <details>
                    <summary className="cursor-pointer text-sm font-medium">
                      Next recorded actions
                    </summary>
                    {c.actions.map((a, i) => (
                      <p key={i} className="mt-2 text-sm">
                        {a.title}: {a.action}
                      </p>
                    ))}
                  </details>
                </div>
              ))
            )}
          </section>
          <section className="space-y-3 rounded-xl border p-5">
            <h2 className="text-xl font-semibold">Action and deadline register</h2>
            <div className="flex flex-wrap gap-2">
              <input
                aria-label="Task title"
                placeholder="Action / follow-up"
                maxLength={240}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="min-w-48 flex-1 rounded border bg-transparent p-2"
              />
              <input
                aria-label="Due date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="rounded border bg-transparent p-2"
              />
              <select
                aria-label="Priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="rounded border bg-transparent p-2"
              >
                {["high", "normal", "low"].map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
              <select
                aria-label="Task recurrence"
                value={cadence}
                onChange={(e) => setCadence(e.target.value)}
                className="rounded border bg-transparent p-2"
              >
                {["none", "weekly", "monthly", "quarterly", "annual"].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <button
                disabled={busy || !title.trim() || !date}
                onClick={() => task("POST", { title, dueDate: date, priority, cadence })}
                className="rounded bg-teal-700 px-3 py-2 text-white disabled:opacity-40"
              >
                Add task
              </button>
            </div>
            {!data.tasks.length ? (
              <p className="text-sm">No tasks recorded.</p>
            ) : (
              data.tasks.map((t) => (
                <div
                  key={t.id}
                  className="flex flex-wrap items-center justify-between gap-2 border-t py-3"
                >
                  <div>
                    <strong className={t.status === "done" ? "line-through" : ""}>{t.title}</strong>
                    <p className="text-xs">
                      {t.priority} priority · due {t.dueDate}
                      {t.cadence && t.cadence !== "none" ? " · " + t.cadence : ""}
                      {t.nextTaskId ? " · next occurrence created" : ""}
                      {t.status === "open" && t.dueDate < today ? " · overdue" : ""}
                    </p>
                  </div>
                  <button
                    disabled={busy}
                    onClick={() =>
                      task("PATCH", { id: t.id, status: t.status === "done" ? "open" : "done" })
                    }
                    className="rounded border px-3 py-2"
                  >
                    {t.status === "done" ? "Reopen" : "Complete"}
                  </button>
                </div>
              ))
            )}
          </section>
        </>
      )}
    </main>
  );
}
