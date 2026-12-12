"use client";
import { useEffect, useRef, useState } from "react";
import { BookOpen, GraduationCap, Search, Library } from "lucide-react";
import Link from "next/link";
import { LearningText } from "./learning-text";
type Course = {
  id: string;
  title: string;
  reviewStatus: string;
  category?: string;
  mode?: string;
  note?: string;
  sourcePages?: number;
  units: number;
  completed: number;
};
type Unit = { id: string; title: string; content: string; completed: boolean };
type Detail = {
  title: string;
  reviewStatus: string;
  category?: string;
  mode?: string;
  note?: string;
  origin?: string;
  sourcePages?: number;
  units: Unit[];
};
export function Academy() {
  const [courses, setCourses] = useState<Course[]>([]),
    [selected, setSelected] = useState(""),
    [detail, setDetail] = useState<Detail | null>(null),
    [unit, setUnit] = useState(0),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [loaded, setLoaded] = useState(false),
    [query, setQuery] = useState(""),
    [category, setCategory] = useState("all");
  const reader = useRef<HTMLElement>(null);
  async function refresh() {
    const r = await fetch("/api/azkar/learning", { cache: "no-store" });
    if (!r.ok) throw Error("Unable to load learning resources");
    setCourses(await r.json());
  }
  useEffect(() => {
    let active = true;
    fetch("/api/azkar/learning", { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw Error("Unable to load learning resources");
        return r.json();
      })
      .then((data) => {
        if (active) {
          setCourses(data);
          setLoaded(true);
        }
      })
      .catch((e) => {
        if (active) {
          setMessage(e.message);
          setLoaded(true);
        }
      });
    return () => {
      active = false;
    };
  }, []);
  async function open(id: string) {
    setBusy(true);
    setMessage("");
    try {
      const r = await fetch("/api/azkar/learning?course=" + encodeURIComponent(id), {
        cache: "no-store",
      });
      if (!r.ok) throw Error("Unable to open course");
      setDetail(await r.json());
      setSelected(id);
      setUnit(0);
      requestAnimationFrame(() => reader.current?.scrollIntoView({ block: "start" }));
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Course unavailable");
    } finally {
      setBusy(false);
    }
  }
  async function complete(u: Unit) {
    setBusy(true);
    try {
      const r = await fetch("/api/azkar/learning", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId: selected, unitId: u.id, completed: !u.completed }),
      });
      if (!r.ok) throw Error("Unable to save progress");
      setDetail((old) =>
        old
          ? {
              ...old,
              units: old.units.map((x) => (x.id === u.id ? { ...x, completed: !u.completed } : x)),
            }
          : old,
      );
      await refresh();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }
  const current = detail?.units[unit],
    categories = [...new Set(courses.map((c) => c.category ?? "Supplementary learning"))].sort(),
    filtered = courses.filter(
      (c) =>
        (category === "all" || c.category === category) &&
        (c.title + " " + (c.note ?? "") + " " + (c.category ?? ""))
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    );
  return (
    <main className="mx-auto max-w-6xl space-y-5">
      <header className="azkar-premium-hero">
        <p className="text-xs tracking-widest text-teal-200">AZKAR / ACADEMY</p>
        <h1 className="mt-2 text-3xl font-bold">Halal Learning Academy</h1>
        <p className="mt-2 max-w-2xl text-sm text-white/80">
          Role-based learning resources, practical workshops, original source readings and personal
          learning progress.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="azkar-hero-tag">
            <BookOpen size={16} />
            {courses.length} learning resources
          </span>
          <span className="azkar-hero-tag">
            <Library size={16} />
            {categories.length} learning categories
          </span>
          <span className="azkar-hero-tag">
            <GraduationCap size={16} />
            <Link href="/curriculum">Assessed competency pathways</Link>
          </span>
        </div>
      </header>
      {message && (
        <p role="status" className="rounded border p-3">
          {message}
        </p>
      )}
      {!loaded ? (
        <p>Loading courses…</p>
      ) : !courses.length ? (
        <p className="rounded border p-4">No local learning resources have been provisioned.</p>
      ) : (
        <>
          <section className="azkar-panel space-y-3">
            <label className="block text-sm font-medium">
              <span className="flex items-center gap-2">
                <Search size={16} />
                Find learning material
              </span>
              <input
                className="mt-1 w-full rounded-xl border border-tq-ln bg-tq-over p-3"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search playbooks, trainer resources or workbooks"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              {["all", ...categories].map((x) => (
                <button
                  key={x}
                  aria-pressed={x === category}
                  onClick={() => setCategory(x)}
                  className={"azkar-chip " + (x === category ? "ring-2 ring-teal-600" : "")}
                >
                  {x === "all" ? "All resources" : x}
                </button>
              ))}
            </div>
            <p className="text-xs text-tq-mut">{filtered.length} matching resources</p>
          </section>
          <div className="grid gap-3 md:grid-cols-3">
            {filtered.map((c) => (
              <button
                disabled={busy}
                key={c.id}
                onClick={() => open(c.id)}
                className={
                  "rounded-xl border p-4 text-left " +
                  (selected === c.id ? "border-teal-600 bg-teal-500/10" : "")
                }
              >
                <span className="block text-[11px] font-semibold uppercase tracking-wide text-tq-mut">
                  {c.category ?? "Learning"}
                </span>
                <strong className="mt-2 block">{c.title}</strong>
                <span className="mt-1 block text-xs text-tq-mut">
                  {c.mode?.replaceAll("-", " ")}
                  {c.sourcePages ? " · " + c.sourcePages + " PDF pages" : ""}
                </span>
                <p className="mt-2 text-xs">
                  {c.completed}/{c.units} units read · {c.reviewStatus}
                </p>
                <div className="mt-2 h-2 rounded bg-slate-300/30">
                  <div
                    className="h-2 rounded bg-teal-600"
                    style={{ width: (c.units ? (100 * c.completed) / c.units : 0) + "%" }}
                  />
                </div>
              </button>
            ))}
            {!filtered.length && (
              <p className="azkar-panel text-sm">
                No matching resources. Change the search or category.
              </p>
            )}
          </div>
        </>
      )}
      {detail && current && (
        <section ref={reader} className="azkar-panel scroll-mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-semibold">{detail.title}</h2>
            <p className="text-sm">
              Unit {unit + 1} of {detail.units.length}
            </p>
          </div>
          {detail.note && (
            <p className="rounded-lg bg-tq-sub p-3 text-sm leading-6">{detail.note}</p>
          )}
          {detail.origin && (
            <div className="flex flex-wrap gap-2 text-xs text-tq-mut">
              <span className="break-all">Source: {detail.origin}</span>
              <Link
                className="underline"
                href={"/regulatory?source=" + encodeURIComponent(selected)}
              >
                Source register
              </Link>
            </div>
          )}
          {detail.mode === "practice-reference" && (
            <p className="text-sm font-medium">
              Practice material includes worked answers. Formal assessed competency remains in the
              Curriculum Centre.
            </p>
          )}
          <label>
            Unit
            <select
              value={unit}
              onChange={(e) => setUnit(Number(e.target.value))}
              className="ml-2 max-w-full rounded border bg-transparent p-2"
            >
              {detail.units.map((u, i) => (
                <option key={u.id} value={i}>
                  {u.completed ? "✓ " : ""}
                  {u.title}
                </option>
              ))}
            </select>
          </label>
          <h3 className="text-lg font-semibold">{current.title}</h3>
          <article className="max-h-[70vh] overflow-auto rounded-xl border border-tq-ln bg-tq-over p-5">
            <LearningText content={current.content} />
          </article>
          <div className="flex flex-wrap gap-2">
            <button
              disabled={busy || unit === 0}
              onClick={() => setUnit((i) => i - 1)}
              className="rounded border px-3 py-2 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              disabled={busy}
              onClick={() => complete(current)}
              className="rounded bg-teal-700 px-4 py-2 text-white"
            >
              {current.completed ? "Mark unread" : "Mark unit read"}
            </button>
            <button
              disabled={busy || unit === detail.units.length - 1}
              onClick={() => setUnit((i) => i + 1)}
              className="rounded border px-3 py-2 disabled:opacity-40"
            >
              Next unit
            </button>
            <Link href="/preparation" className="rounded border px-3 py-2">
              Practice competency exercises
            </Link>
            <Link href="/curriculum" className="rounded border px-3 py-2">
              Role-based competency assessment
            </Link>
            <Link href="/intelligence" className="rounded border px-3 py-2">
              Ask AZKAR
            </Link>
          </div>
        </section>
      )}
    </main>
  );
}
