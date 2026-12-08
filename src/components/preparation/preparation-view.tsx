"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  activeCatalogue,
  blankCheck,
  evaluate,
  type Workspace,
  type Mode,
  type Status,
  type Check,
} from "@/lib/domain/preparation";
import {
  schemes,
  selectedScheme,
  sectionFor,
  milestones,
  derivePreparationRegime,
  type Journey,
  type MilestoneKey,
  type Milestone,
} from "@/lib/domain/azkar-journey";
import { documentTemplates } from "@/lib/domain/azkar-document-templates";
import { TrainingExercise } from "./training-exercise";
import { EvidencePanel } from "./evidence-panel";
const input = "w-full rounded-lg border border-slate-400/40 bg-transparent p-2.5";
const panel = "rounded-xl border border-slate-400/30 p-5 space-y-4";
const btn = "rounded-lg bg-teal-700 px-4 py-2 text-white disabled:opacity-40";
const secondary = "rounded-lg border border-slate-400/50 px-4 py-2 disabled:opacity-40";
const steps = [
  "Applicant",
  "Assessment",
  "Summary & actions",
  "Mock audit & training",
  "Attachments & exports",
  "Certification journey",
];
type Case = { id: string; title: string; createdAt: string };
type History = {
  revision: number;
  updatedAt: string;
  score: number;
  gaps: number;
  pending: number;
};
const emptyMilestone: Milestone = { status: "not-started", date: "", reference: "", notes: "" };
export function PreparationView({
  canExport,
  initialMode = "application",
  initialCase = "default",
}: {
  canExport: boolean;
  initialMode?: Mode;
  initialCase?: string;
}) {
  const [templateId, setTemplateId] = useState("application");
  const [caseId, setCaseId] = useState(initialCase),
    [cases, setCases] = useState<Case[]>([]),
    [caseTitle, setCaseTitle] = useState("");
  const [mode, setMode] = useState<Mode>(initialMode),
    [w, setW] = useState<Workspace | null>(null),
    [dirty, setDirty] = useState(false),
    [busy, setBusy] = useState(false),
    [msg, setMsg] = useState(""),
    [step, setStep] = useState(0),
    [q, setQ] = useState(0),
    [filter, setFilter] = useState(""),
    [openOnly, setOpenOnly] = useState(false),
    [history, setHistory] = useState<History[]>([]);
  const query = "mode=" + mode + "&case=" + encodeURIComponent(caseId);
  useEffect(() => {
    let cancelled = false;
    fetch("/api/preparation/cases?mode=" + mode, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (!cancelled) setCases(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [mode]);
  useEffect(() => {
    let cancelled = false;
    fetch("/api/preparation?" + query, { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((data) => {
        if (!cancelled) {
          setW(data);
          setDirty(false);
        }
      })
      .catch(() => {
        if (!cancelled) setMsg("Unable to load workspace.");
      });
    fetch("/api/preparation?" + query + "&history=1", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (!cancelled) setHistory(Array.isArray(data) ? data : []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [query]);
  async function save() {
    if (!w) return;
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch("/api/preparation?" + query, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(w),
      });
      const data = await r.json();
      if (!r.ok) throw Error(data.error);
      setW(data);
      setDirty(false);
      setMsg("Workspace saved.");
      const h = await fetch("/api/preparation?" + query + "&history=1", { cache: "no-store" });
      if (h.ok) setHistory(await h.json());
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }
  function changeMode(m: Mode) {
    if (m === mode || busy) return;
    if (dirty && !window.confirm("Discard unsaved changes?")) return;
    setW(null);
    setMsg("");
    setHistory([]);
    setStep(0);
    setQ(0);
    setFilter("");
    setCaseId("default");
    setCases([]);
    setMode(m);
  }
  function switchCase(id: string) {
    if (id === caseId || busy) return;
    if (dirty && !window.confirm("Discard unsaved changes?")) return;
    setW(null);
    setHistory([]);
    setStep(0);
    setQ(0);
    setFilter("");
    setMsg("");
    setCaseId(id);
  }
  async function newCase() {
    if (!caseTitle.trim() || busy) return;
    if (dirty && !window.confirm("Discard unsaved changes?")) return;
    setBusy(true);
    try {
      const r = await fetch("/api/preparation/cases?mode=" + mode, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: caseTitle }),
      });
      const data = await r.json();
      if (!r.ok) throw Error(data.error);
      setCases((old) => [data, ...old]);
      setCaseTitle("");
      setW(null);
      setHistory([]);
      setStep(0);
      setQ(0);
      setFilter("");
      setDirty(false);
      setCaseId(data.id);
      setMsg("New assessment created.");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Unable to create assessment");
    } finally {
      setBusy(false);
    }
  }
  function update(k: keyof Workspace, v: string) {
    setW((old) => (old ? { ...old, [k]: v } : old));
    setDirty(true);
  }
  function journey(k: Exclude<keyof Journey, "milestones" | "trainingAnswers">, v: string) {
    setW((old) => (old ? { ...old, journey: { ...old.journey, [k]: v } } : old));
    setDirty(true);
  }
  function answer(id: string, value: number) {
    setW((old) =>
      old
        ? {
            ...old,
            journey: {
              ...old.journey,
              trainingAnswers: { ...old.journey.trainingAnswers, [id]: value },
            },
          }
        : old,
    );
    setDirty(true);
  }
  function changeMilestone(id: MilestoneKey, k: keyof Milestone, v: string) {
    setW((old) =>
      old
        ? {
            ...old,
            journey: {
              ...old.journey,
              milestones: {
                ...old.journey.milestones,
                [id]: { ...(old.journey.milestones[id] ?? emptyMilestone), [k]: v },
              },
            },
          }
        : old,
    );
    setDirty(true);
  }
  function check(id: string, k: keyof Check, v: string) {
    setW((old) =>
      old
        ? { ...old, checks: { ...old.checks, [id]: { ...(old.checks[id] ?? blankCheck), [k]: v } } }
        : old,
    );
    setDirty(true);
  }
  const summary = w ? evaluate(w) : null;
  const active = w ? activeCatalogue(w) : [];
  const rows = active.filter(
    (r) =>
      (r.title + " " + r.clause + " " + r.key + " " + r.document + " " + sectionFor(r))
        .toLowerCase()
        .includes(filter.toLowerCase()) &&
      (!openOnly ||
        !w?.checks[r.id] ||
        w.checks[r.id].status === "pending" ||
        w.checks[r.id].status === "gap" ||
        (w.checks[r.id].status === "verified" &&
          (!w.checks[r.id].source || !w.checks[r.id].evidence)) ||
        (w.checks[r.id].status === "not-applicable" &&
          (!w.checks[r.id].source || !w.checks[r.id].action))),
  );
  const current = rows[Math.min(q, Math.max(0, rows.length - 1))];
  const scheme = w ? selectedScheme(w.scheme) : undefined;
  const tr = (en: string, ms: string) => (w?.journey.language === "ms" ? ms : en);
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <header className="rounded-2xl bg-teal-950 p-6 text-white">
        <p className="text-xs font-semibold tracking-[0.2em] text-teal-200">
          AZKAR / HALAL READINESS
        </p>
        <h1 className="mt-2 text-3xl font-bold">
          {tr("Certification preparation centre", "Pusat persediaan pensijilan")}
        </h1>
        <p className="mt-2 text-sm text-teal-100">
          {tr(
            "Assess requirements, resolve gaps, build evidence, and track your certification journey.",
            "Nilai keperluan, tangani jurang, sediakan bukti dan jejak perjalanan pensijilan.",
          )}
        </p>
      </header>
      <div className="flex flex-wrap gap-2">
        <button
          className={mode === "application" ? btn : secondary}
          disabled={busy}
          onClick={() => changeMode("application")}
        >
          {tr("Application preparation", "Persediaan permohonan")}
        </button>
        <button
          className={mode === "practice" ? btn : secondary}
          disabled={busy}
          onClick={() => changeMode("practice")}
        >
          {tr("Mock audit & training", "Audit simulasi & latihan")}
        </button>
        {w && (
          <select
            aria-label="Workspace language"
            className={secondary}
            value={w.journey.language}
            onChange={(e) => journey("language", e.target.value)}
          >
            <option value="en">English</option>
            <option value="ms">Bahasa Melayu</option>
          </select>
        )}
      </div>
      <section className={panel}>
        <h2 className="font-semibold">My assessments</h2>
        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Select assessment"
            className={secondary}
            disabled={busy}
            value={caseId}
            onChange={(e) => switchCase(e.target.value)}
          >
            <option value="default">Main workspace</option>
            {cases.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
          <input
            aria-label="New assessment title"
            className="rounded-lg border bg-transparent px-3 py-2"
            value={caseTitle}
            maxLength={120}
            placeholder="New assessment / site name"
            onChange={(e) => setCaseTitle(e.target.value)}
          />
          <button className={btn} disabled={busy || !caseTitle.trim()} onClick={newCase}>
            Create assessment
          </button>
        </div>
      </section>
      {msg && (
        <p role="status" className="rounded-lg border p-3 text-sm">
          {msg}
        </p>
      )}
      {!w || !summary ? (
        <p>{msg || "Loading workspace…"}</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              [tr("Self-assessment coverage", "Liputan penilaian kendiri"), summary.score + "%"],
              [tr("Evidence recorded", "Bukti direkodkan"), summary.verified],
              [tr("Gaps", "Jurang"), summary.gaps],
              [tr("Pending", "Belum selesai"), summary.pending],
            ].map(([k, v]) => (
              <div key={k} className={panel}>
                <p className="text-xs">{k}</p>
                <p className="text-2xl font-bold">{v}</p>
              </div>
            ))}
          </div>
          <nav aria-label="Preparation steps" className="flex flex-wrap gap-2">
            {steps.map((s, i) => (
              <button key={s} className={i === step ? btn : secondary} onClick={() => setStep(i)}>
                {i + 1}. {s}
              </button>
            ))}
          </nav>
          <fieldset disabled={busy} className="space-y-4">
            {step === 0 && (
              <section className={panel}>
                <h2 className="text-xl font-semibold">
                  {tr("Applicant, premises and scheme", "Pemohon, premis dan skim")}
                </h2>
                <div className="grid gap-3 md:grid-cols-2">
                  {(
                    [
                      ["applicant", "Legal applicant name"],
                      ["registration", "Registration number"],
                      ["premises", "Premises / site"],
                      ["scope", "Products / services and application scope"],
                    ] as const
                  ).map(([k, label]) => (
                    <label key={k} className="text-sm">
                      {label}
                      <input
                        className={input}
                        value={w[k]}
                        onChange={(e) => update(k, e.target.value)}
                      />
                    </label>
                  ))}
                  <label>
                    Certification scheme
                    <select
                      className={input}
                      value={scheme?.id ?? ""}
                      onChange={(e) => {
                        update("scheme", e.target.value);
                        setQ(0);
                        setFilter("");
                      }}
                    >
                      <option value="">Select a scheme</option>
                      {schemes.map((s) => (
                        <option key={s.id} value={s.id}>
                          {w.journey.language === "ms" ? s.msName : s.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Industry category
                    <select
                      className={input}
                      value={w.journey.industrySize}
                      onChange={(e) => journey("industrySize", e.target.value)}
                    >
                      <option value="">Select category</option>
                      {["Micro", "Small", "Medium", "Large", "Other / to be determined"].map(
                        (s) => (
                          <option key={s}>{s}</option>
                        ),
                      )}
                    </select>
                  </label>
                  <label>
                    Application type
                    <select
                      className={input}
                      value={w.journey.applicationType}
                      onChange={(e) => journey("applicationType", e.target.value)}
                    >
                      {[
                        "New application",
                        "Renewal",
                        "Additional scope",
                        "Combined application",
                      ].map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                  {(
                    [
                      ["businessType", "Nature of business / premises category"],
                      ["picName", "Person in charge"],
                      ["picEmail", "PIC email"],
                    ] as const
                  ).map(([k, label]) => (
                    <label key={k}>
                      {label}
                      {k === "businessType" && scheme?.id === "premises" ? (
                        <select
                          className={input}
                          value={w.journey.businessType}
                          onChange={(e) => {
                            journey("businessType", e.target.value);
                            setQ(0);
                          }}
                        >
                          <option value="">Select premises type</option>
                          {[
                            "Hotel",
                            "Centralized cafeteria",
                            "Chain premises",
                            "Catering / central kitchen / convention centre",
                            "Other food premises",
                          ].map((x) => (
                            <option key={x}>{x}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={k === "picEmail" ? "email" : "text"}
                          className={input}
                          value={w.journey[k]}
                          onChange={(e) => journey(k, e.target.value)}
                        />
                      )}
                    </label>
                  ))}
                  {scheme?.id === "logistics" && (
                    <label>
                      Logistics service scope
                      <input
                        className={input}
                        value={w.journey.logisticsScope}
                        placeholder="Transportation, warehousing, retailing or combined"
                        onChange={(e) => journey("logisticsScope", e.target.value)}
                      />
                    </label>
                  )}
                </div>
                {scheme && (
                  <div className="rounded-lg bg-teal-500/10 p-3 text-sm">
                    <strong>Reference standard(s): {scheme.standard}</strong>
                    <p>
                      MHMS system: {derivePreparationRegime(w.scheme, w.journey)} · MHMS 2020 §7.
                    </p>
                    <p>
                      Reference sources:{" "}
                      <a
                        className="underline"
                        href="https://www.halal.gov.my/"
                        target="_blank"
                        rel="noreferrer"
                      >
                        Halal Malaysia
                      </a>{" "}
                      ·{" "}
                      <a
                        className="underline"
                        href="https://mysol.jsm.gov.my/"
                        target="_blank"
                        rel="noreferrer"
                      >
                        Standards Malaysia
                      </a>
                      .
                    </p>
                  </div>
                )}
                <button className={btn} onClick={() => setStep(1)} disabled={!scheme}>
                  Start / resume assessment
                </button>
              </section>
            )}
            {step === 1 && (
              <section className={panel}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xl font-semibold">Guided assessment</h2>
                  <span className="text-sm">
                    {rows.length ? Math.min(q + 1, rows.length) : 0} of {rows.length} questions
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded bg-slate-300/30">
                  <div
                    className="h-full bg-teal-600"
                    style={{
                      width:
                        (rows.length ? (100 * Math.min(q + 1, rows.length)) / rows.length : 0) +
                        "%",
                    }}
                  />
                </div>
                <input
                  aria-label="Filter questions"
                  className={input}
                  value={filter}
                  onChange={(e) => {
                    setFilter(e.target.value);
                    setQ(0);
                  }}
                  placeholder="Find clause, topic or requirement"
                />
                <label className="flex gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={openOnly}
                    onChange={(e) => {
                      setOpenOnly(e.target.checked);
                      setQ(0);
                    }}
                  />
                  Show unanswered and gaps
                </label>
                {current &&
                  (() => {
                    const c = w.checks[current.id] ?? blankCheck;
                    return (
                      <div className="space-y-3 rounded-xl border border-slate-400/30 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-teal-600">
                          {sectionFor(current)} · {current.id}
                        </p>
                        <h3 className="text-lg font-semibold">{current.title}</h3>
                        <p className="text-sm">
                          {current.document} · {current.clause}
                        </p>
                        <div className="rounded bg-slate-500/10 p-3 text-sm">
                          <strong>Evidence of compliance</strong>
                          <p>
                            {current.guidance ??
                              "Identify the applicable official clause, documented control, responsible person and actual evidence demonstrating implementation."}
                          </p>
                          <p className="mt-2">
                            Example: dated approval, relevant register, controlled SOP, inspection
                            record or traceable supporting file.
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {(
                            [
                              ["verified", "Yes / evidence reviewed"],
                              ["gap", "No / action needed"],
                              ["not-applicable", "Not applicable"],
                              ["pending", "Pending"],
                            ] as const
                          ).map(([v, label]) => (
                            <button
                              key={v}
                              className={c.status === v ? btn : secondary}
                              onClick={() => check(current.id, "status", v as Status)}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                        <label className="block">
                          Official source / edition / clause
                          <input
                            className={input}
                            value={c.source}
                            onChange={(e) => check(current.id, "source", e.target.value)}
                          />
                        </label>
                        <label className="block">
                          Evidence reference
                          <textarea
                            className={input}
                            value={c.evidence}
                            onChange={(e) => check(current.id, "evidence", e.target.value)}
                          />
                        </label>
                        <label className="block">
                          Corrective action / applicability rationale
                          <textarea
                            className={input}
                            value={c.action}
                            onChange={(e) => check(current.id, "action", e.target.value)}
                          />
                        </label>
                      </div>
                    );
                  })()}
                {!current && <p>No matching requirements.</p>}
                <div className="flex flex-wrap gap-2">
                  <button
                    className={secondary}
                    disabled={q <= 0}
                    onClick={() => setQ(Math.max(0, q - 1))}
                  >
                    Previous
                  </button>
                  <button
                    className={btn}
                    disabled={q >= rows.length - 1}
                    onClick={() => setQ(q + 1)}
                  >
                    Next question
                  </button>
                  <button className={secondary} onClick={() => setStep(2)}>
                    Review summary
                  </button>
                </div>
              </section>
            )}
            {step === 2 && (
              <section className={panel}>
                <h2 className="text-xl font-semibold">Assessment summary and corrective actions</h2>
                <p>
                  {summary.reviewComplete
                    ? "Self-assessment recorded complete."
                    : "Outstanding self-assessment and actions remain."}{" "}
                  · {summary.excluded} exclusions recorded.
                </p>
                <div className="grid gap-2 md:grid-cols-2">
                  {[...new Set(active.map(sectionFor))].map((s) => {
                    const rr = active.filter((r) => sectionFor(r) === s);
                    const n = rr.filter(
                      (r) =>
                        w.checks[r.id]?.status === "verified" &&
                        w.checks[r.id]?.evidence &&
                        w.checks[r.id]?.source,
                    ).length;
                    return (
                      <button
                        className="rounded border p-3 text-left"
                        key={s}
                        onClick={() => {
                          setFilter(s);
                          setQ(0);
                          setStep(1);
                        }}
                      >
                        <strong>{s}</strong>
                        <p className="text-sm">
                          {n}/{rr.length} evidence-reviewed
                        </p>
                      </button>
                    );
                  })}
                </div>
                <h3 className="font-semibold">Open actions and unanswered requirements</h3>
                <div className="max-h-96 overflow-auto divide-y divide-slate-400/30">
                  {active
                    .filter((r) => {
                      const c = w.checks[r.id];
                      return (
                        !c ||
                        c.status === "gap" ||
                        c.status === "pending" ||
                        (c.status === "verified" && (!c.source || !c.evidence)) ||
                        (c.status === "not-applicable" && (!c.source || !c.action))
                      );
                    })
                    .map((r) => (
                      <div key={r.id} className="py-2 flex justify-between gap-3 text-sm">
                        <div>
                          <strong>{r.title}</strong>
                          <p>{w.checks[r.id]?.action || "Review and record action"}</p>
                        </div>
                        <button
                          className={secondary}
                          onClick={() => {
                            setFilter(r.key);
                            setQ(0);
                            setOpenOnly(false);
                            setStep(1);
                          }}
                        >
                          Review
                        </button>
                      </div>
                    ))}
                </div>
                <div className="grid gap-3 md:grid-cols-3">
                  <label>
                    Review due date
                    <input
                      type="date"
                      className={input}
                      value={w.journey.reviewDueDate}
                      onChange={(e) => journey("reviewDueDate", e.target.value)}
                    />
                  </label>
                  <label>
                    Estimated preparation cost (RM)
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className={input}
                      value={w.journey.estimatedCost}
                      onChange={(e) => journey("estimatedCost", e.target.value)}
                    />
                  </label>
                  <label>
                    Cost basis / quote
                    <input
                      className={input}
                      value={w.journey.costBasis}
                      onChange={(e) => journey("costBasis", e.target.value)}
                    />
                  </label>
                </div>
                {mode === "application" && (
                  <div className="rounded-lg border p-3 space-y-2">
                    <h3 className="font-semibold">Independent evidence review</h3>
                    <p className="text-sm">
                      Assign a separate reviewer to the saved revision and its supporting files.
                      Self-assessment coverage is not independent acceptance.
                    </p>
                    {!dirty && w.revision > 0 && (
                      <Link
                        className={secondary + " inline-block"}
                        href={
                          "/evidence-review?case=" +
                          encodeURIComponent(caseId) +
                          "&revision=" +
                          w.revision
                        }
                      >
                        Request or inspect review
                      </Link>
                    )}
                  </div>
                )}
                <h3 className="font-semibold">Assessment history</h3>
                {history.length ? (
                  <div className="overflow-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr>
                          {["Revision", "Saved", "Coverage", "Gaps", "Pending"].map((h) => (
                            <th key={h} className="p-2 text-left">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {history.map((h) => (
                          <tr key={h.revision} className="border-t">
                            <td className="p-2">{h.revision}</td>
                            <td>{h.updatedAt.slice(0, 19).replace("T", " ")}</td>
                            <td>{h.score}%</td>
                            <td>{h.gaps}</td>
                            <td>{h.pending}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-sm">Save an assessment to begin the history.</p>
                )}
              </section>
            )}
            {step === 3 && (
              <section className={panel}>
                <h2 className="text-xl font-semibold">Mock audit, coaching and competency</h2>
                <TrainingExercise
                  scheme={scheme?.id ?? ""}
                  answers={w.journey.trainingAnswers}
                  onAnswer={answer}
                />
                <div className="grid gap-2 md:grid-cols-3">
                  {[
                    ["/audits", "Internal audit workspace"],
                    ["/has/training", "Training records"],
                    ["/ncrs", "NCR / corrective action"],
                  ].map(([href, label]) => (
                    <a key={href} href={href} className={secondary}>
                      {label}
                    </a>
                  ))}
                </div>
                {(
                  [
                    ["inspection", "Site inspection — area, observation, control, evidence"],
                    ["interview", "Interview — role, question, response, assessor"],
                    ["sampling", "Sampling / traceability — batch, input, output, reconciliation"],
                    [
                      "training",
                      "Coaching and competency — role, objective, exercise, assessment, outcome",
                    ],
                    [
                      "corrective",
                      "CAPA — finding, root cause, owner, due date, correction, effectiveness",
                    ],
                  ] as const
                ).map(([k, label]) => (
                  <label key={k} className="block text-sm">
                    {label}
                    <textarea
                      rows={5}
                      className={input}
                      value={w[k]}
                      onChange={(e) => update(k, e.target.value)}
                    />
                  </label>
                ))}
              </section>
            )}
            {step === 4 && (
              <>
                <EvidencePanel key={query} mode={mode} caseId={caseId} />
                <section className={panel}>
                  <h2 className="text-xl font-semibold">Document centre</h2>
                  <p>
                    Application profile, requirement register, audit working papers, certification
                    tracker, evidence index and supporting attachments. The ZIP contains the
                    complete editable document studio pack.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {canExport && !dirty && w.revision > 0 ? (
                      ["docx", "xlsx", "pdf", "zip"].map((f) => (
                        <a
                          key={f}
                          className={secondary}
                          href={"/api/preparation/export?" + query + "&format=" + f}
                        >
                          Download {f.toUpperCase()}
                        </a>
                      ))
                    ) : (
                      <p className="text-sm">
                        {canExport
                          ? "Save the workspace to generate documents."
                          : "Document export permission required."}
                      </p>
                    )}
                  </div>
                  <div className="space-y-3 rounded-lg border p-4">
                    <h3 className="font-semibold">Individual document studio</h3>
                    <label>
                      Document type
                      <select
                        className={input}
                        value={templateId}
                        onChange={(e) => setTemplateId(e.target.value)}
                      >
                        {documentTemplates.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.title}
                          </option>
                        ))}
                      </select>
                    </label>
                    <p className="text-sm">
                      {documentTemplates.find((t) => t.id === templateId)?.purpose}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {canExport &&
                        !dirty &&
                        w.revision > 0 &&
                        ["docx", "xlsx", "pdf"].map((f) => (
                          <a
                            key={f}
                            className={secondary}
                            href={
                              "/api/preparation/export?" +
                              query +
                              "&template=" +
                              templateId +
                              "&format=" +
                              f
                            }
                          >
                            Download {f.toUpperCase()}
                          </a>
                        ))}
                    </div>
                  </div>
                </section>
              </>
            )}
            {step === 5 && (
              <section className={panel}>
                <h2 className="text-xl font-semibold">Certification journey</h2>
                <p className="text-sm">
                  Record milestones, dates, external references and supporting notes. External
                  application status is entered manually.
                </p>
                {milestones.map(([id, label], i) => {
                  const m = w.journey.milestones[id] ?? emptyMilestone;
                  return (
                    <details key={id} className="rounded-lg border p-3">
                      <summary className="cursor-pointer font-medium">
                        {i + 1}. {label} — {m.status}
                      </summary>
                      <div className="grid gap-2 pt-3 md:grid-cols-2">
                        <label>
                          Status
                          <select
                            className={input}
                            value={m.status}
                            onChange={(e) => changeMilestone(id, "status", e.target.value)}
                          >
                            {["not-started", "in-progress", "completed", "not-applicable"].map(
                              (s) => (
                                <option key={s}>{s}</option>
                              ),
                            )}
                          </select>
                        </label>
                        <label>
                          Date
                          <input
                            type="date"
                            className={input}
                            value={m.date}
                            onChange={(e) => changeMilestone(id, "date", e.target.value)}
                          />
                        </label>
                        <label>
                          Reference
                          <input
                            className={input}
                            value={m.reference}
                            onChange={(e) => changeMilestone(id, "reference", e.target.value)}
                          />
                        </label>
                        <label>
                          Notes
                          <textarea
                            className={input}
                            value={m.notes}
                            onChange={(e) => changeMilestone(id, "notes", e.target.value)}
                          />
                        </label>
                      </div>
                    </details>
                  );
                })}
                <a
                  className={secondary + " inline-block"}
                  href="https://myehalal.halal.gov.my/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Open MYeHALAL
                </a>
              </section>
            )}
          </fieldset>
          <div className="sticky bottom-2 z-10 flex flex-wrap items-center gap-2 rounded-xl border bg-tq-bg p-3">
            <button className={btn} disabled={!dirty || busy} onClick={save}>
              {busy ? "Saving…" : "Save workspace"}
            </button>
            <button
              className={secondary}
              disabled={step === 0 || busy}
              onClick={() => setStep(step - 1)}
            >
              Previous step
            </button>
            <button
              className={secondary}
              disabled={step === steps.length - 1 || busy}
              onClick={() => setStep(step + 1)}
            >
              Next step
            </button>
            <span className="text-xs">{dirty ? "Unsaved changes" : "Revision " + w.revision}</span>
          </div>
        </>
      )}
    </div>
  );
}
