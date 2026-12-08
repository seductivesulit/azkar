"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { documentTemplates } from "@/lib/domain/azkar-document-templates";
type FileMeta = { id: string; name: string; sha256: string };
type Content = {
  title: string;
  applicant: string;
  premises: string;
  source: string;
  rows: string[][];
  files: FileMeta[];
  approval: { by: string; at: string; note: string } | null;
};
type Doc = {
  id: string;
  state: string;
  revision: number;
  version: number;
  templateId: string;
  content: Content;
  canEdit: boolean;
  canReview: boolean;
  evidenceCurrent: boolean;
  availableFiles: FileMeta[];
  history?: { version: number; revision: number; state: string; note: string; createdAt: string }[];
};
type Desk = {
  actor: string;
  canCreate: boolean;
  cases: { id: string; title: string }[];
  reviewers: { id: string; name: string }[];
  documents: Doc[];
};
const btn = "rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium disabled:opacity-50";
const input = "w-full rounded-lg border border-slate-300 bg-transparent p-2 text-sm";
const api = "/api/azkar/controlled-documents";
export function ControlledDocumentDesk() {
  const [desk, setDesk] = useState<Desk | null>(null),
    [doc, setDoc] = useState<Doc | null>(null),
    [draft, setDraft] = useState<Content | null>(null),
    [caseId, setCase] = useState("default"),
    [template, setTemplate] = useState(documentTemplates[0].id),
    [reviewerId, setReviewer] = useState(""),
    [note, setNote] = useState(""),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  async function request(url: string, body?: unknown) {
    const r = await fetch(
      url,
      body === undefined
        ? { cache: "no-store" }
        : {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          },
    );
    const data = await r.json();
    if (!r.ok) throw Error(data.error ?? "Request failed");
    return data;
  }
  function select(d: Doc) {
    setDoc(d);
    setDraft(structuredClone(d.content));
    setNote("");
  }
  async function refresh() {
    setDesk(await request(api));
  }
  useEffect(() => {
    fetch(api, { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw Error("Document studio unavailable");
        setDesk(await r.json());
      })
      .catch((e) => setMessage(e.message));
  }, []);
  async function run(work: () => Promise<void>) {
    setBusy(true);
    setMessage("");
    try {
      await work();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Request failed");
    } finally {
      setBusy(false);
    }
  }
  async function act(action: string) {
    if (!doc || !draft) return;
    await run(async () => {
      const d = await request(api + "?id=" + doc.id, {
        action,
        version: doc.version,
        note,
        ...(action === "save"
          ? {
              title: draft.title,
              applicant: draft.applicant,
              premises: draft.premises,
              source: draft.source,
              rows: draft.rows,
              fileIds: draft.files.map((f) => f.id),
            }
          : {}),
      });
      select(d);
      await refresh();
      setMessage("Document updated.");
    });
  }
  const t = doc ? documentTemplates.find((x) => x.id === doc.templateId) : undefined,
    editable = !!doc?.canEdit && ["draft", "changes-required"].includes(doc.state);
  const change = (key: "title" | "applicant" | "premises" | "source", value: string) =>
    setDraft((d) => (d ? { ...d, [key]: value } : d));
  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 md:p-8">
      <header>
        <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
          AZKAR / Document control
        </p>
        <h1 className="mt-2 text-3xl font-bold">Controlled Document Studio</h1>
        <p className="mt-2 text-sm text-slate-500">
          Create actual applicant records from 33 templates. Separate independent review, issue and
          revision history from illustrative training examples.
        </p>
      </header>
      {message && (
        <p role="status" className="rounded-lg border p-3 text-sm">
          {message}
        </p>
      )}
      {!desk ? (
        <p>Loading document workspace…</p>
      ) : (
        <>
          <section className="rounded-xl border p-4">
            <h2 className="font-semibold">Create controlled document</h2>
            {desk.canCreate ? (
              <div className="mt-3 grid gap-3 md:grid-cols-4">
                <label className="text-sm">
                  Application
                  <select
                    className={input}
                    value={caseId}
                    onChange={(e) => setCase(e.target.value)}
                  >
                    {desk.cases.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-sm">
                  Template
                  <select
                    className={input}
                    value={template}
                    onChange={(e) => setTemplate(e.target.value)}
                  >
                    {documentTemplates.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-sm">
                  Independent reviewer
                  <select
                    className={input}
                    value={reviewerId}
                    onChange={(e) => setReviewer(e.target.value)}
                  >
                    <option value="">Select reviewer</option>
                    {desk.reviewers.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  className={btn + " self-end bg-teal-700 text-white"}
                  disabled={busy || !reviewerId}
                  onClick={() =>
                    run(async () => {
                      select(await request(api, { caseId, templateId: template, reviewerId }));
                      await refresh();
                    })
                  }
                >
                  Create draft
                </button>
              </div>
            ) : (
              <p className="text-sm">Your role permits review only.</p>
            )}
          </section>
          <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
            <aside className="space-y-2 rounded-xl border p-3">
              <h2 className="p-1 font-semibold">My documents and reviews</h2>
              {desk.documents.length === 0 && <p className="text-sm">No documents yet.</p>}
              {desk.documents.map((d) => (
                <button
                  key={d.id}
                  className={
                    btn +
                    " block w-full text-left " +
                    (d.id === doc?.id ? "border-teal-600 bg-teal-50 text-slate-900" : "")
                  }
                  disabled={busy}
                  onClick={() => run(async () => select(await request(api + "?id=" + d.id)))}
                >
                  {d.content.title}
                  <span className="mt-1 block text-xs opacity-70">
                    Rev {d.revision} · {d.state}
                  </span>
                </button>
              ))}
            </aside>
            <section className="min-w-0 space-y-5 rounded-xl border p-4">
              {!doc || !draft || !t ? (
                <p>Select or create a document.</p>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xl font-bold">{doc.content.title}</h2>
                    <span className="rounded-full border px-3 py-1 text-xs font-semibold">
                      Revision {doc.revision} · {doc.state}
                    </span>
                  </div>
                  <p className="text-sm">{t.guidance}</p>
                  <p className="text-xs text-slate-500">Required evidence: {t.requiredEvidence}</p>
                  <div className="grid gap-3 md:grid-cols-2">
                    {(["title", "applicant", "premises", "source"] as const).map((k) => (
                      <label className="text-sm capitalize" key={k}>
                        {k === "source" ? "Applicable source / clause reference" : k}
                        <textarea
                          rows={k === "source" ? 3 : 1}
                          className={input}
                          disabled={!editable || busy}
                          value={draft[k]}
                          onChange={(e) => change(k, e.target.value)}
                        />
                      </label>
                    ))}
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-sm">
                      <thead>
                        <tr>
                          {t.columns.map((c, i) => (
                            <th className="border p-2 text-left" key={i}>
                              {c}
                            </th>
                          ))}
                          {editable && <th className="border p-2">Row</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {draft.rows.map((row, i) => (
                          <tr key={i}>
                            {row.map((v, j) => (
                              <td key={j} className="min-w-32 border p-1">
                                <textarea
                                  aria-label={t.columns[j] + " row " + (i + 1)}
                                  className="w-full bg-transparent p-1"
                                  rows={3}
                                  value={v}
                                  disabled={!editable || busy}
                                  onChange={(e) =>
                                    setDraft((d) =>
                                      d
                                        ? {
                                            ...d,
                                            rows: d.rows.map((r, a) =>
                                              a === i
                                                ? r.map((x, b) => (b === j ? e.target.value : x))
                                                : r,
                                            ),
                                          }
                                        : d,
                                    )
                                  }
                                />
                              </td>
                            ))}
                            {editable && (
                              <td className="border p-1">
                                <button
                                  className={btn}
                                  onClick={() =>
                                    setDraft((d) =>
                                      d ? { ...d, rows: d.rows.filter((_, a) => a !== i) } : d,
                                    )
                                  }
                                >
                                  Remove
                                </button>
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {editable && (
                    <button
                      className={btn}
                      onClick={() =>
                        setDraft((d) =>
                          d ? { ...d, rows: [...d.rows, t.columns.map(() => "")] } : d,
                        )
                      }
                    >
                      Add row
                    </button>
                  )}
                  <section className="space-y-2">
                    <h3 className="font-semibold">Supporting evidence</h3>
                    <p className="text-xs text-slate-500">
                      Upload actual files in{" "}
                      <Link href="/preparation" className="underline">
                        Preparation Centre
                      </Link>
                      , then link them here. Evidence references are checked against the selected
                      application.
                    </p>
                    {!doc.evidenceCurrent && (
                      <p className="text-sm text-red-600">
                        Referenced evidence changed or is missing. Approval or issue cannot proceed.
                      </p>
                    )}
                    {editable
                      ? doc.availableFiles.map((f) => (
                          <label key={f.id} className="flex gap-2 text-sm">
                            <input
                              type="checkbox"
                              checked={draft.files.some((x) => x.id === f.id)}
                              onChange={(e) =>
                                setDraft((d) =>
                                  d
                                    ? {
                                        ...d,
                                        files: e.target.checked
                                          ? [...d.files, f]
                                          : d.files.filter((x) => x.id !== f.id),
                                      }
                                    : d,
                                )
                              }
                            />
                            {f.name}
                          </label>
                        ))
                      : doc.content.files.map((f) => (
                          <Link
                            key={f.id}
                            href={api + "?id=" + doc.id + "&file=" + f.id}
                            prefetch={false}
                            download
                            className="block text-sm underline"
                          >
                            {f.name}
                          </Link>
                        ))}
                  </section>
                  {doc.content.approval && (
                    <p className="rounded-lg border p-3 text-sm">
                      Independent approval: {doc.content.approval.at.slice(0, 10)} —{" "}
                      {doc.content.approval.note}
                    </p>
                  )}
                  <label className="block text-sm">
                    Change or decision note
                    <textarea
                      className={input}
                      rows={3}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                    />
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {editable && (
                      <>
                        <button className={btn} disabled={busy} onClick={() => act("save")}>
                          Save draft
                        </button>
                        <button
                          className={btn}
                          disabled={busy || JSON.stringify(draft) !== JSON.stringify(doc.content)}
                          onClick={() => act("submit")}
                        >
                          Submit saved draft
                        </button>
                      </>
                    )}
                    {doc.canReview && doc.state === "submitted" && (
                      <>
                        <button
                          className={btn + " bg-teal-700 text-white"}
                          disabled={busy || !note.trim()}
                          onClick={() => act("approve")}
                        >
                          Approve
                        </button>
                        <button
                          className={btn}
                          disabled={busy || !note.trim()}
                          onClick={() => act("return")}
                        >
                          Return for changes
                        </button>
                      </>
                    )}
                    {doc.canEdit && doc.state === "approved" && (
                      <button className={btn} disabled={busy} onClick={() => act("publish")}>
                        Issue document
                      </button>
                    )}
                    {doc.canEdit && ["approved", "published"].includes(doc.state) && (
                      <button
                        className={btn}
                        disabled={busy || !note.trim()}
                        onClick={() => act("revise")}
                      >
                        New revision
                      </button>
                    )}
                    {doc.canEdit && doc.state === "published" && (
                      <button
                        className={btn}
                        disabled={busy || !note.trim()}
                        onClick={() => act("archive")}
                      >
                        Archive
                      </button>
                    )}
                  </div>
                  {doc.canEdit && (
                    <div className="flex flex-wrap gap-2">
                      {["docx", "xlsx", "pdf"].map((f) => (
                        <Link
                          key={f}
                          href={api + "?id=" + doc.id + "&format=" + f}
                          download
                          prefetch={false}
                          className={btn}
                        >
                          {f.toUpperCase()} export
                        </Link>
                      ))}
                    </div>
                  )}
                  <h3 className="font-semibold">Version and approval history</h3>
                  <div className="divide-y">
                    {doc.history?.map((v) => (
                      <div
                        key={v.version}
                        className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"
                      >
                        <div>
                          Rev {v.revision} / v{v.version} · {v.state}
                          <p className="text-xs opacity-70">
                            {v.createdAt.slice(0, 10)} · {v.note}
                          </p>
                        </div>
                        {doc.canEdit && (
                          <Link
                            href={api + "?id=" + doc.id + "&format=docx&version=" + v.version}
                            download
                            prefetch={false}
                            className="underline"
                          >
                            Export version
                          </Link>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </section>
          </div>
        </>
      )}
    </main>
  );
}
