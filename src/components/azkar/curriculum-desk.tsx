"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { practicalRubric } from "@/lib/domain/azkar-curriculum-rubric";
type Course = {
  id: string;
  title: string;
  roles: string;
  duration: string;
  objectives: string[];
  capstone: string;
  units: string[];
  questions: { id: string; prompt: string; choices: string[] }[];
  available: boolean;
  read: number;
  unitsTotal: number;
  examPassed: boolean;
  examScore: number | null;
  practicalPassed: boolean;
  competency: boolean;
};
type Practical = {
  id: string;
  courseId: string;
  learnerId: string;
  reviewerId: string;
  documentId: string;
  note: string;
  state: string;
  canReview: boolean;
  reviewNote: string;
};
type Desk = {
  actor: string;
  courses: Course[];
  practicals: Practical[];
  reviewers: { id: string; name: string }[];
  documents: { id: string; name: string; status: string }[];
};
type Exam = {
  score: number;
  passed: boolean;
  results: { id: string; correct: boolean; answer: string; explanation: string }[];
};
const field = "w-full rounded border bg-transparent p-2 text-sm",
  btn = "rounded bg-teal-700 px-4 py-2 text-white disabled:opacity-40";
export function CurriculumDesk() {
  const [d, setD] = useState<Desk | null>(null),
    [id, setId] = useState(""),
    [answers, setAnswers] = useState<Record<string, number>>({}),
    [exam, setExam] = useState<Exam | null>(null),
    [reviewer, setReviewer] = useState(""),
    [document, setDocument] = useState(""),
    [note, setNote] = useState(""),
    [reviewId, setReviewId] = useState(""),
    [marks, setMarks] = useState<Record<string, number>>({}),
    [reviewNote, setReviewNote] = useState(""),
    [busy, setBusy] = useState(false),
    [msg, setMsg] = useState("");
  const api = "/api/azkar/curriculum",
    course = d?.courses.find((x) => x.id === id),
    review = d?.practicals.find((x) => x.id === reviewId);
  async function refresh() {
    const r = await fetch(api, { cache: "no-store" });
    if (!r.ok) throw Error("Curriculum unavailable");
    setD(await r.json());
  }
  useEffect(() => {
    fetch(api, { cache: "no-store" })
      .then((r) => {
        if (!r.ok) throw Error("Curriculum unavailable");
        return r.json();
      })
      .then(setD)
      .catch((e) => setMsg(e.message));
  }, []);
  async function run(body: object) {
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch(api, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const x = await r.json();
      if (!r.ok) throw Error(x.error);
      if ("results" in x) setExam(x);
      else setMsg("Recorded successfully.");
      await refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Request failed");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="space-y-5">
      <header className="rounded-xl bg-teal-950 p-6 text-white">
        <h1 className="text-2xl font-bold">Structured training and competency</h1>
        <p className="mt-2 text-sm">
          Internal learning pathways: source playbooks, knowledge assessment, practical capstone and
          separate trainer review. These are internal competency records, not HPB-issued
          credentials.
        </p>
      </header>
      {msg && <p role="status">{msg}</p>}
      {d && (
        <>
          <div className="grid gap-3 md:grid-cols-3">
            {d.courses.map((c) => (
              <button
                key={c.id}
                className="rounded border p-3 text-left"
                onClick={() => {
                  setId(c.id);
                  setAnswers({});
                  setExam(null);
                }}
              >
                <strong>{c.title}</strong>
                <p className="text-xs">{c.roles}</p>
                <p className="text-sm">
                  {c.available
                    ? c.read + "/" + c.unitsTotal + " units read"
                    : "Source material not installed"}
                </p>
                <p>
                  {c.competency
                    ? "Internal competency recorded"
                    : c.examPassed
                      ? "Knowledge assessment passed"
                      : "Learning pending"}
                </p>
              </button>
            ))}
          </div>
          {course && (
            <section className="space-y-4 rounded border p-4">
              <h2 className="text-xl font-bold">{course.title}</h2>
              <p>{course.duration}</p>
              <h3 className="font-semibold">Learning objectives</h3>
              {course.objectives.map((o) => (
                <p key={o}>• {o}</p>
              ))}
              <h3 className="font-semibold">Lesson sequence</h3>
              {course.units.map((u, i) => (
                <p key={u}>
                  {i + 1}. {u}
                </p>
              ))}
              <Link className="underline" href="/academy">
                Study the complete local playbook in Academy
              </Link>
              <h3 className="font-semibold">Knowledge assessment</h3>
              {course.questions.map((q) => (
                <fieldset key={q.id} className="space-y-2 rounded border p-3">
                  <legend className="font-medium">{q.prompt}</legend>
                  {q.choices.map((c, i) => (
                    <label key={i} className="flex gap-2 text-sm">
                      <input
                        type="radio"
                        name={q.id}
                        checked={answers[q.id] === i}
                        onChange={() => setAnswers((a) => ({ ...a, [q.id]: i }))}
                      />
                      {c}
                    </label>
                  ))}
                </fieldset>
              ))}
              <button
                className={btn}
                disabled={
                  busy ||
                  !course.available ||
                  !course.unitsTotal ||
                  course.read !== course.unitsTotal ||
                  Object.keys(answers).length !== course.questions.length
                }
                onClick={() => run({ action: "exam", courseId: id, answers })}
              >
                Grade knowledge assessment
              </button>
              {exam && (
                <div className="space-y-2 border p-3">
                  <strong>
                    {exam.score}% · {exam.passed ? "Passed" : "Further study required"}
                  </strong>
                  {exam.results.map((r) => (
                    <p key={r.id} className="text-sm">
                      {r.correct ? "Correct" : "Review"}: {r.answer} — {r.explanation}
                    </p>
                  ))}
                </div>
              )}
              <h3 className="font-semibold">Practical capstone</h3>
              <p>{course.capstone}</p>
              {practicalRubric.map((r) => (
                <p key={r.id} className="text-sm">
                  {r.label}: {r.weight} marks
                </p>
              ))}
              <p className="text-xs">
                Practical pass: 80/100 with at least 20/30 in evidence and controls. Attach actual
                approved records or clearly labelled training artefacts.
              </p>
              <label>
                Supporting document
                <select
                  className={field}
                  value={document}
                  onChange={(e) => setDocument(e.target.value)}
                >
                  <option value="">Select document</option>
                  {d.documents.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name} · {x.status}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Independent reviewer
                <select
                  className={field}
                  value={reviewer}
                  onChange={(e) => setReviewer(e.target.value)}
                >
                  <option value="">Select reviewer</option>
                  {d.reviewers.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Evidence and learning reflection
                <textarea
                  className={field}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                />
              </label>
              <button
                className={btn}
                disabled={busy || !course.examPassed || !reviewer || !document || !note.trim()}
                onClick={() =>
                  run({
                    action: "submit",
                    courseId: id,
                    reviewerId: reviewer,
                    documentId: document,
                    note,
                  })
                }
              >
                Submit practical for review
              </button>
            </section>
          )}
          <section className="space-y-3 rounded border p-4">
            <h2 className="font-semibold">Practical submissions and reviewer queue</h2>
            {d.practicals.map((p) => (
              <button
                key={p.id}
                className="block w-full rounded border p-3 text-left"
                onClick={() => {
                  setReviewId(p.id);
                  setMarks({});
                  setReviewNote("");
                }}
              >
                {d.courses.find((c) => c.id === p.courseId)?.title} · {p.state}
                <p className="text-xs">{p.note}</p>
              </button>
            ))}
            {review && (
              <div className="space-y-3">
                <p>
                  Document:{" "}
                  {d.documents.find((x) => x.id === review.documentId)?.name ?? review.documentId}
                </p>
                <Link className="underline" href="/documents">
                  Inspect approved supporting evidence in Documents
                </Link>
                <p>{review.reviewNote}</p>
                {review.canReview && review.state === "submitted" && (
                  <>
                    {practicalRubric.map((r) => (
                      <label className="block" key={r.id}>
                        {r.label} (0–{r.weight})
                        <input
                          className={field}
                          type="number"
                          min={0}
                          max={r.weight}
                          value={marks[r.id] ?? ""}
                          onChange={(e) =>
                            setMarks((m) => ({ ...m, [r.id]: Number(e.target.value) }))
                          }
                        />
                      </label>
                    ))}
                    <label>
                      Review rationale
                      <textarea
                        className={field}
                        value={reviewNote}
                        onChange={(e) => setReviewNote(e.target.value)}
                      />
                    </label>
                    <button
                      className={btn}
                      disabled={busy || Object.keys(marks).length !== 4 || !reviewNote.trim()}
                      onClick={() =>
                        run({
                          action: "review",
                          courseId: review.courseId,
                          id: review.id,
                          marks,
                          note: reviewNote,
                        })
                      }
                    >
                      Record independent competency review
                    </button>
                  </>
                )}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
