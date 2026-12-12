"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { lessonView, evaluatePractice } from "@/lib/domain/academy-v2-practice";
type Lesson = NonNullable<ReturnType<typeof lessonView>>;
type Result = ReturnType<typeof evaluatePractice>;
type Attempt = { lessonId: string; version: string; completedAt: string; result: Result };
const button =
  "rounded-lg border border-tq-ln px-4 py-3 text-left hover:bg-tq-fill focus-visible:outline-2 focus-visible:outline-teal-600 disabled:opacity-50";
export function PracticeStudio() {
  const [catalog, setCatalog] = useState<Lesson[]>([]),
    [history, setHistory] = useState<Attempt[]>([]),
    [lesson, setLesson] = useState<Lesson | null>(null),
    [choices, setChoices] = useState<string[]>([]),
    [attempt, setAttempt] = useState(""),
    [result, setResult] = useState<Result | null>(null),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [loaded, setLoaded] = useState(false);
  const endpoint = "/api/azkar/practice-preview";
  async function refresh() {
    const r = await fetch(endpoint, { cache: "no-store" });
    if (!r.ok) throw Error("Preview unavailable");
    const d = await r.json();
    setCatalog(d.lessons);
    setHistory(d.attempts);
  }
  useEffect(() => {
    let active = true;
    fetch(endpoint, { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw Error("Preview unavailable");
        return r.json();
      })
      .then((d) => {
        if (active) {
          setCatalog(d.lessons);
          setHistory(d.attempts);
        }
      })
      .catch((e) => {
        if (active) setMessage(e.message);
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);
  function open(l: Lesson) {
    setLesson(l);
    setChoices([]);
    setResult(null);
    setAttempt(crypto.randomUUID());
    setMessage("");
  }
  async function choose(id: string) {
    if (!lesson || busy) return;
    setBusy(true);
    setMessage("");
    const path = [...choices, id];
    try {
      const r = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          lessonId: lesson.id,
          version: lesson.version,
          attemptId: attempt,
          choices: path,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw Error(d.error || "Unable to record practice");
      setChoices(path);
      setResult(d);
      if (d.complete) {
        try {
          await refresh();
        } catch {
          setMessage("Practice recorded; reload to refresh history.");
        }
      }
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Request failed");
    } finally {
      setBusy(false);
    }
  }
  const node = result ? result.next : lesson?.entry;
  return (
    <main className="mx-auto max-w-5xl space-y-5">
      <header className="azkar-premium-hero">
        <p className="text-xs tracking-widest text-teal-200">AZKAR / LEARNING STUDIO</p>
        <h1 className="mt-2 text-3xl font-bold">Interactive practice authoring preview</h1>
        <p className="mt-2 text-sm text-white/80">
          Evaluate original case-based lessons and branching decisions. Restricted to training
          managers; not approved training or formal competency credit.
        </p>
      </header>
      <Link className="underline" href="/academy">
        Return to Academy
      </Link>
      {message && (
        <p role="alert" className="rounded border p-3">
          {message}
        </p>
      )}
      {!loaded ? (
        <p>Loading preview…</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {catalog.map((l) => (
            <button key={l.id} disabled={busy} onClick={() => open(l)} className={button}>
              <span className="text-xs text-tq-mut">
                {l.faculty} · {l.minutes} minutes · Review pending
              </span>
              <strong className="block mt-2">{l.title}</strong>
            </button>
          ))}
        </div>
      )}
      {lesson && (
        <section className="azkar-panel space-y-5">
          <h2 className="text-2xl font-bold">{lesson.title}</h2>
          <p className="text-sm text-tq-mut">Prerequisite: {lesson.prerequisite}</p>
          <h3 className="font-semibold">What you will be able to do</h3>
          <ul className="list-disc pl-5 space-y-1">
            {lesson.objectives.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <h3 className="font-semibold">Understand the concept</h3>
          <p className="leading-7">{lesson.concept}</p>
          <details className="rounded border p-4">
            <summary className="cursor-pointer font-semibold">Professional explanation</summary>
            <p className="mt-3 leading-7">{lesson.advanced}</p>
          </details>
          <h3 className="font-semibold">Operational workflow</h3>
          <ol className="grid gap-2 sm:grid-cols-5">
            {lesson.workflow.map((x, i) => (
              <li key={x} className="rounded-lg border p-3">
                <span className="block text-xs text-tq-mut">Step {i + 1}</span>
                {x}
              </li>
            ))}
          </ol>
          {lesson.diagram && (
            <figure className="space-y-2">
              <div className="overflow-x-auto rounded-lg border border-tq-ln">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={lesson.diagram.path}
                  alt={lesson.diagram.alt}
                  className="w-full min-w-[640px] h-auto"
                  loading="lazy"
                />
              </div>
              <figcaption className="text-sm text-tq-mut">{lesson.diagram.caption}</figcaption>
            </figure>
          )}
          <h3 className="font-semibold">Worked example</h3>
          <p>{lesson.example}</p>
          <section className="rounded-xl border border-tq-ln p-4 space-y-3">
            <h3 className="text-lg font-semibold">Make your decision</h3>
            {result?.feedback.map((f) => (
              <div key={f.stage} className="rounded border p-3 text-sm">
                <strong>
                  {f.critical
                    ? "Critical error"
                    : f.points
                      ? "Appropriate decision"
                      : "Review needed"}
                </strong>
                <p>{f.feedback}</p>
              </div>
            ))}
            {node && (
              <>
                <p className="font-medium">{node.prompt}</p>
                <div className="rounded-lg bg-tq-sub p-3">
                  <h4 className="font-semibold">Synthetic evidence records</h4>
                  <ul className="mt-2 list-disc pl-5 space-y-1 text-sm">
                    {node.evidence.map((e) => (
                      <li key={e}>{e}</li>
                    ))}
                  </ul>
                </div>
                <div className="grid gap-2">
                  {node.choices.map((c) => (
                    <button
                      key={c.id}
                      disabled={busy}
                      className={button}
                      onClick={() => choose(c.id)}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </>
            )}
            {result?.complete && (
              <div role="status" className="rounded border p-4 space-y-2">
                <strong>Practice score: {result.score}%</strong>
                <p>
                  {result.remediation
                    ? "Targeted remediation required. Earlier errors remain recorded."
                    : "Practice path completed without errors."}
                </p>
                <p className="text-sm">Reviewer preview only, not formal competency credit.</p>
                <button className={button} onClick={() => open(lesson)}>
                  Start fresh attempt
                </button>
              </div>
            )}
          </section>
          <h3 className="font-semibold">Common mistakes</h3>
          <ul className="list-disc pl-5">
            {lesson.mistakes.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <h3 className="font-semibold">Practical assignment</h3>
          <p>{lesson.assignment}</p>
          <h3 className="font-semibold">Evidence checklist</h3>
          <ul className="list-disc pl-5">
            {lesson.evidenceChecklist.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <h3 className="font-semibold">Glossary</h3>
          <dl>
            {lesson.glossary.map((x) => (
              <div key={x.term}>
                <dt className="font-medium">{x.term}</dt>
                <dd>{x.definition}</dd>
              </div>
            ))}
          </dl>
          <h3 className="font-semibold">Summary and revision</h3>
          <p>{lesson.summary}</p>
          <p>{lesson.revision}</p>
          <div className="rounded border p-3 text-sm">
            <a className="underline" href={lesson.source.url} target="_blank" rel="noreferrer">
              {lesson.source.title}
            </a>
            <p>{lesson.source.scope}</p>
          </div>
        </section>
      )}
      <section className="azkar-panel space-y-3">
        <h2 className="text-xl font-semibold">Recorded practice history</h2>
        {history.length ? (
          history.map((h, i) => (
            <div key={i} className="rounded border p-3">
              <strong>{catalog.find((l) => l.id === h.lessonId)?.title || h.lessonId}</strong>
              <p className="text-sm">
                {new Date(h.completedAt).toLocaleString()} · {h.result.score}% ·{" "}
                {h.result.remediation ? "Remediation required" : "Completed"} · {h.version}
              </p>
            </div>
          ))
        ) : (
          <p>No completed preview attempts recorded.</p>
        )}
      </section>
    </main>
  );
}
