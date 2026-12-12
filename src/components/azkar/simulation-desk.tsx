"use client";
import { useEffect, useState } from "react";
import { schemes } from "@/lib/domain/azkar-journey";
import type { Response, SessionKind } from "@/lib/domain/azkar-simulations";
type Q = {
  id: string;
  stage: string;
  title: string;
  prompt: string;
  choices: string[];
  intent: string;
  evidence: string;
  critical: boolean;
};
type Finding = {
  id: string;
  stage: string;
  title: string;
  correct: boolean;
  critical: boolean;
  correctChoice: string;
  expectedEvidence: string;
  recordedEvidence: string;
  notes: string;
  feedback: string;
};
type Session = {
  id: string;
  title: string;
  kind: SessionKind;
  scheme: string;
  track: string;
  level: string;
  status: string;
  revision: number;
  responses: Record<string, Response>;
  questions: Q[];
  result: {
    answered: number;
    total: number;
    score: number;
    criticalErrors: number;
    results: Finding[];
  } | null;
};
type Item = {
  id: string;
  title: string;
  status: string;
  kind: string;
  answered: number;
  total: number;
  score: number | null;
};
const field = "w-full rounded-lg border bg-transparent px-3 py-2 text-sm",
  btn = "rounded-lg border px-3 py-2 text-sm disabled:opacity-40";
const paths = [
  ["management", "Owner and management"],
  ["executive", "Halal Executive and committee"],
  ["operations", "Production and warehouse"],
  ["procurement", "Purchasing and supplier assurance"],
  ["administration", "Administration and records"],
];
export function SimulationDesk() {
  const [list, setList] = useState<Item[]>([]),
    [session, setSession] = useState<Session | null>(null),
    [kind, setKind] = useState<SessionKind>("audit"),
    [scheme, setScheme] = useState("logistics"),
    [track, setTrack] = useState("executive"),
    [level, setLevel] = useState("intermediate"),
    [title, setTitle] = useState(""),
    [idx, setIdx] = useState(0),
    [busy, setBusy] = useState(false),
    [dirty, setDirty] = useState(false),
    [msg, setMsg] = useState("");
  async function refresh() {
    const r = await fetch("/api/azkar/simulations", { cache: "no-store" });
    if (r.ok) setList(await r.json());
  }
  useEffect(() => {
    let active = true;
    fetch("/api/azkar/simulations", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : []))
      .then((x) => {
        if (active) setList(x);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  async function run(id?: string, body?: object) {
    if (busy) return;
    if ((!body || !id) && dirty && !window.confirm("Discard unsaved exercise changes?")) return;
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch(
        "/api/azkar/simulations" + (id ? "?id=" + encodeURIComponent(id) : ""),
        body
          ? {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(body),
            }
          : { cache: "no-store" },
      );
      const data = await r.json();
      if (!r.ok) throw Error(data.error);
      setSession(data);
      setDirty(false);
      if (!id || !body) setIdx(0);
      await refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Unable to save");
    } finally {
      setBusy(false);
    }
  }
  const q = session?.questions[idx],
    answer = q ? session?.responses[q.id] : undefined;
  function change(p: Partial<Response>) {
    if (!q || !session) return;
    setSession({
      ...session,
      responses: {
        ...session.responses,
        [q.id]: {
          choice: answer?.choice ?? -1,
          evidence: answer?.evidence ?? "",
          notes: answer?.notes ?? "",
          ...p,
        },
      },
    });
    setDirty(true);
  }
  function save(finish = false) {
    if (session)
      void run(session.id, { revision: session.revision, responses: session.responses, finish });
  }
  function download() {
    if (!session?.result) return;
    const blob = new Blob(
      [
        JSON.stringify(
          {
            title: session.title,
            scope: session.scheme,
            kind: session.kind,
            level: session.level,
            revision: session.revision,
            exercise: session.result,
          },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob),
      a = document.createElement("a");
    a.href = url;
    a.download = "AZKAR-exercise-" + session.id + ".json";
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <main className="mx-auto max-w-6xl space-y-5">
      <header className="rounded-2xl bg-teal-950 p-6 text-white">
        <p className="text-xs tracking-widest text-teal-200">AZKAR / PRACTICE</p>
        <h1 className="mt-2 text-3xl font-bold">Audit simulator & competency assessment</h1>
        <p className="mt-2 text-sm">
          Practice the audit journey, record evidence observations and receive an independently
          calculated learning result.
        </p>
      </header>
      {msg && (
        <p role="alert" className="rounded border p-3">
          {msg}
        </p>
      )}
      <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
        <aside className="space-y-4">
          <section className="space-y-3 rounded-xl border p-4">
            <h2 className="font-semibold">Start a new exercise</h2>
            <label className="block text-sm">
              Type
              <select
                className={field}
                value={kind}
                onChange={(e) => setKind(e.target.value as SessionKind)}
              >
                <option value="audit">Full mock audit</option>
                <option value="competency">Role-based assessment</option>
              </select>
            </label>
            <label className="block text-sm">
              Scheme
              <select className={field} value={scheme} onChange={(e) => setScheme(e.target.value)}>
                {schemes.map((s) => (
                  <option value={s.id} key={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            {kind === "competency" && (
              <label className="block text-sm">
                Pathway
                <select className={field} value={track} onChange={(e) => setTrack(e.target.value)}>
                  {paths.map(([id, name]) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className="block text-sm">
              Difficulty
              <select className={field} value={level} onChange={(e) => setLevel(e.target.value)}>
                {["beginner", "intermediate", "advanced"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              Exercise name
              <input
                className={field}
                value={title}
                maxLength={160}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <button
              className="w-full rounded-lg bg-teal-700 p-2 text-white disabled:opacity-40"
              disabled={busy || !title.trim()}
              onClick={() => run(undefined, { kind, scheme, track, level, title })}
            >
              Create exercise
            </button>
          </section>
          <section className="space-y-2 rounded-xl border p-4">
            <h2 className="font-semibold">Saved exercises</h2>
            {list.map((s) => (
              <button
                key={s.id}
                disabled={busy}
                onClick={() => run(s.id)}
                className={
                  "block w-full rounded-lg border p-3 text-left text-sm " +
                  (s.id === session?.id ? "border-teal-600" : "")
                }
              >
                <strong>{s.title}</strong>
                <p className="text-xs opacity-70">
                  {s.kind} · {s.answered}/{s.total} · {s.score === null ? s.status : s.score + "%"}
                </p>
              </button>
            ))}
          </section>
        </aside>
        <section className="min-w-0 space-y-4 rounded-xl border p-5">
          {!session ? (
            <p>Choose a saved exercise or create a new one.</p>
          ) : (
            <>
              <h2 className="text-xl font-semibold">{session.title}</h2>
              <p className="text-sm">
                {session.kind === "audit" ? "Mock audit" : "Competency exercise"} · {session.level}{" "}
                · Revision {session.revision}
              </p>
              {session.result ? (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded border p-4">
                      <p>Exercise score</p>
                      <strong className="text-3xl">{session.result.score}%</strong>
                    </div>
                    <div className="rounded border p-4">
                      <p>Critical learning errors</p>
                      <strong className="text-3xl">{session.result.criticalErrors}</strong>
                    </div>
                  </div>
                  <p className="text-sm">
                    Results assess practice answers, not actual certification compliance. Recorded
                    evidence references are not automatically verified.
                  </p>
                  {session.result.results.map((f) => (
                    <details key={f.id} className="rounded border p-3">
                      <summary className="font-medium">
                        {f.stage} · {f.title} —{" "}
                        {f.correct ? "Correct" : f.critical ? "Critical review" : "Review"}
                      </summary>
                      <p className="mt-2 text-sm">
                        <strong>Expected approach:</strong> {f.correctChoice}
                      </p>
                      <p className="text-sm">{f.feedback}</p>
                      <p className="text-sm">
                        <strong>Evidence:</strong> {f.expectedEvidence}
                      </p>
                      <p className="text-sm">
                        <strong>Recorded:</strong> {f.recordedEvidence || "None"}
                      </p>
                      <p className="text-sm">{f.notes}</p>
                    </details>
                  ))}
                  <button className={btn} onClick={download}>
                    Download structured exercise report
                  </button>
                  <button className={btn} onClick={() => window.print()}>
                    Print report
                  </button>
                </>
              ) : (
                q && (
                  <>
                    <div className="h-2 rounded bg-slate-500/20">
                      <div
                        className="h-2 rounded bg-teal-600"
                        style={{
                          width:
                            (100 *
                              Object.values(session.responses).filter((r) => r.choice >= 0)
                                .length) /
                              session.questions.length +
                            "%",
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wide">{q.stage}</p>
                      <p className="text-sm">
                        {idx + 1}/{session.questions.length}
                      </p>
                    </div>
                    <label className="block text-sm">
                      Jump to question
                      <select
                        className={field}
                        value={idx}
                        onChange={(e) => setIdx(Number(e.target.value))}
                      >
                        {session.questions.map((x, i) => (
                          <option key={x.id} value={i}>
                            {i + 1}. {x.title}
                          </option>
                        ))}
                      </select>
                    </label>
                    <h3 className="text-lg font-semibold">{q.title}</h3>
                    <p>{q.prompt}</p>
                    <fieldset className="space-y-2">
                      <legend className="sr-only">Select a response</legend>
                      {q.choices.map((c, i) => (
                        <label
                          key={i}
                          className={
                            "flex cursor-pointer gap-3 rounded-lg border p-3 text-sm " +
                            (answer?.choice === i ? "border-teal-600 bg-teal-500/10" : "")
                          }
                        >
                          <input
                            type="radio"
                            name={q.id}
                            checked={answer?.choice === i}
                            onChange={() => change({ choice: i })}
                          />
                          {c}
                        </label>
                      ))}
                    </fieldset>
                    <details className="rounded border p-3">
                      <summary>Auditor intent and evidence to prepare</summary>
                      <p className="mt-2 text-sm">{q.intent}</p>
                      <p className="text-sm">{q.evidence}</p>
                    </details>
                    <label className="block text-sm">
                      Evidence references (optional)
                      <textarea
                        className={field}
                        rows={2}
                        maxLength={2000}
                        disabled={!answer || answer.choice < 0}
                        value={answer?.evidence ?? ""}
                        onChange={(e) => change({ evidence: e.target.value })}
                      />
                    </label>
                    <label className="block text-sm">
                      Observations and learning notes
                      <textarea
                        className={field}
                        rows={3}
                        maxLength={2000}
                        disabled={!answer || answer.choice < 0}
                        value={answer?.notes ?? ""}
                        onChange={(e) => change({ notes: e.target.value })}
                      />
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <button
                        className={btn}
                        disabled={busy || idx === 0}
                        onClick={() => setIdx((i) => i - 1)}
                      >
                        Previous
                      </button>
                      <button
                        className={btn}
                        disabled={busy || idx === session.questions.length - 1}
                        onClick={() => setIdx((i) => i + 1)}
                      >
                        Next
                      </button>
                      <button className={btn} disabled={busy || !dirty} onClick={() => save()}>
                        Save progress
                      </button>
                      <button
                        className="rounded-lg bg-teal-700 px-3 py-2 text-sm text-white disabled:opacity-40"
                        disabled={
                          busy ||
                          Object.values(session.responses).filter((r) => r.choice >= 0).length !==
                            session.questions.length
                        }
                        onClick={() => save(true)}
                      >
                        Finalize exercise
                      </button>
                    </div>
                    {dirty && (
                      <p className="text-xs text-amber-700 dark:text-amber-300">Unsaved changes</p>
                    )}
                  </>
                )
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}
