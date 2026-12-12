"use client";
import Link from "next/link";
import { AiQualificationLab } from "./ai-qualification-lab";
import { citationLine } from "@/lib/domain/azkar-source-parts";
import { useState, useRef, useEffect, Fragment } from "react";
import {
  BookOpen,
  ClipboardCheck,
  Copy,
  Check,
  ArrowUp,
  FileDown,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import type { AiAnswer } from "@/lib/domain/azkar-ai-answer";
import { type AiProcessingMode } from "@/lib/domain/azkar-ai-processing";
import { specialistIds, specialistLabels } from "@/lib/domain/azkar-specialist-prompts";
type Source = {
  source?: string;
  number: number;
  title: string;
  locator: string;
  url: string;
  kind: string;
  reviewStatus: string;
  text: string;
};
type Result = {
  provider?: string | null;
  routing?: { reason: string; attempts: { provider: string; model: string; status: string }[] };
  research?: {
    status: string;
    checkedAt: string | null;
    notice: string;
    candidates: { title: string; url: string; status: string }[];
  };
  retrievalMode?: string;
  answer: string;
  structured: AiAnswer;
  model: string | null;
  sources: Source[];
  usage: { promptTokens: number; completionTokens: number } | null;
};
type Turn = { id: string; question: string; result: Result; persona: string };
type SavedThread = { id: string; title: string; revision: number; expiresAt: string };
const modes = specialistIds.map((id) => ({
  id,
  title: specialistLabels[id],
  desc: "Source-grounded specialist workflow",
  Icon: id === "auditor" ? ClipboardCheck : id === "knowledge" ? BookOpen : ShieldCheck,
}));
function Inline({ value, prefix, sources }: { value: string; prefix: string; sources: Source[] }) {
  return (
    <>
      {value.split(/(\*\*[^*]+\*\*|\[\d+\])/g).map((s, i) => {
        if (/^\*\*/.test(s)) return <strong key={i}>{s.slice(2, -2)}</strong>;
        const match = s.match(/^\[(\d+)\]$/);
        if (match && sources.some((x) => x.number === Number(match[1])))
          return (
            <a
              key={i}
              href={"#" + prefix + "-source-" + match[1]}
              className="mx-0.5 inline-flex rounded bg-teal-500/10 px-1.5 text-xs font-medium text-teal-700 dark:text-teal-300"
            >
              [{match[1]}]
            </a>
          );
        return <Fragment key={i}>{s}</Fragment>;
      })}
    </>
  );
}
function Answer({ turn, onFollow }: { turn: Turn; onFollow: (q: string) => void }) {
  const { result, id } = turn,
    a = result.structured;
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState("");
  const inline = (v: string) => <Inline value={v} prefix={id} sources={result.sources} />;
  const refs = (r: number[]) => inline(r.map((n) => "[" + n + "]").join(" "));
  async function copy() {
    try {
      await navigator.clipboard.writeText(result.answer);
      setCopied(true);
    } catch {
      setNotice("Clipboard unavailable; use the Markdown download.");
    }
  }
  function download() {
    const blob = new Blob(
      [
        result.answer +
          "\n\n## References\n" +
          result.sources
            .map((s) => "[" + s.number + "] " + s.title + " — " + s.locator + " — " + s.url)
            .join("\n"),
      ],
      { type: "text/markdown;charset=utf-8" },
    );
    const url = URL.createObjectURL(blob),
      a = document.createElement("a");
    a.href = url;
    a.download = "AZKAR-response.md";
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <article className="space-y-5 break-words text-sm leading-7">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-300">
        <span className="rounded bg-teal-700 px-2 py-1 text-white">AZ</span>
        {modes.find((m) => m.id === turn.persona)?.title}
      </div>
      <h2 className="text-xl font-bold leading-tight md:text-2xl">{a.title}</h2>
      <p className="text-[15px] leading-7">{inline(a.summary)}</p>
      {a.sections.map((s, i) => (
        <section key={i} className="space-y-2">
          <h3 className="text-lg font-semibold leading-tight">{s.heading}</h3>
          {s.paragraphs.map((p, j) => (
            <p className="whitespace-pre-line" key={j}>
              {inline(p)}
            </p>
          ))}
          {s.bullets.length > 0 && (
            <ul className="list-disc space-y-1 pl-6">
              {s.bullets.map((b, j) => (
                <li key={j}>{inline(b)}</li>
              ))}
            </ul>
          )}
          {s.references.length > 0 && <div>{refs(s.references)}</div>}
        </section>
      ))}
      {a.table.columns.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-lg font-semibold">{a.table.heading}</h3>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[420px] border-collapse text-left text-sm">
              <thead className="bg-teal-500/10">
                <tr>
                  {a.table.columns.map((c, i) => (
                    <th className="p-3 font-semibold" key={i}>
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {a.table.rows.map((r, i) => (
                  <tr key={i} className="border-t">
                    {r.map((c, j) => (
                      <td className="min-w-24 p-3 align-top" key={j}>
                        {inline(c)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {a.actions.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-lg font-semibold">Action plan</h3>
          {a.actions.map((s, i) => (
            <div key={i} className="rounded-xl border p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={
                    "rounded-full px-2 py-0.5 text-xs font-semibold " +
                    (s.priority === "critical"
                      ? "bg-red-500/10 text-red-700 dark:text-red-300"
                      : s.priority === "high"
                        ? "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                        : "bg-slate-500/10")
                  }
                >
                  {s.priority}
                </span>
                <strong>
                  {i + 1}. {inline(s.action)}
                </strong>
              </div>
              <p className="mt-1">
                <strong>Owner:</strong> {s.owner}
              </p>
              <p>
                <strong>Evidence:</strong> {inline(s.evidence)} {refs(s.references)}
              </p>
            </div>
          ))}
        </section>
      )}
      {a.uncertainties.length > 0 && (
        <section className="rounded-xl border border-amber-500/40 p-4">
          <h3 className="font-semibold">Points to verify</h3>
          <ul className="list-disc pl-5">
            {a.uncertainties.map((s, i) => (
              <li key={i}>{inline(s)}</li>
            ))}
          </ul>
        </section>
      )}
      {result.research && result.research.status !== "not-triggered" && (
        <details className="rounded-xl border p-3">
          <summary className="cursor-pointer font-semibold">
            Research status: {result.research.status}
          </summary>
          <p className="text-xs">{result.research.notice}</p>
          {result.research.candidates.map((c, i) => (
            <p key={i} className="text-xs">
              <a className="underline" href={c.url} target="_blank" rel="noreferrer">
                {c.title}
              </a>{" "}
              — {c.status}
            </p>
          ))}
        </details>
      )}
      {result.sources.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-base font-semibold">Source references</h3>
          {result.sources.map((s) => (
            <details
              id={id + "-source-" + s.number}
              key={s.number}
              className="scroll-mt-24 rounded-xl border px-3 py-2"
            >
              <summary className="cursor-pointer font-medium">
                [{s.number}] {s.title}
              </summary>
              <p className="text-xs opacity-75">
                {s.locator} · {s.kind} · {s.reviewStatus}
              </p>
              <p className="mt-2 whitespace-pre-wrap text-xs">{s.text}</p>
              {s.source && (
                <Link
                  href={
                    "/regulatory?source=" +
                    encodeURIComponent(s.source) +
                    (citationLine(s.locator) ? "&line=" + citationLine(s.locator) : "") +
                    "#source-reader"
                  }
                  className="mr-3 text-teal-700 underline dark:text-teal-300"
                >
                  Open source register
                </Link>
              )}
              {/^https:\/\//.test(s.url) && (
                <a
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-teal-700 underline dark:text-teal-300"
                >
                  Publisher
                </a>
              )}
            </details>
          ))}
        </section>
      )}
      <div className="flex flex-wrap items-center gap-2 border-t pt-3">
        <button
          onClick={copy}
          className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5"
        >
          {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? "Copied" : "Copy"}
        </button>
        <button
          onClick={download}
          className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5"
        >
          <FileDown size={15} /> Download
        </button>
        <span className="text-xs opacity-70">
          {result.provider ? result.provider.toUpperCase() + " · " : ""}
          {result.model ?? "Evidence retrieval"}
          {result.retrievalMode ? " · " + result.retrievalMode : ""}
          {result.usage
            ? " · " + (result.usage.promptTokens + result.usage.completionTokens) + " tokens"
            : ""}
        </span>
      </div>
      {result.routing && (
        <details className="rounded-lg border p-3 text-xs">
          <summary className="cursor-pointer font-medium">AI routing and verification</summary>
          <p className="mt-2">Result: {result.routing.reason}</p>
          {result.routing.attempts.map((a, i) => (
            <p key={i}>
              {a.provider} · {a.model} · {a.status}
            </p>
          ))}
        </details>
      )}
      {notice && <p role="status">{notice}</p>}
      {a.followUp.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-medium">Explore further</h3>
          {a.followUp.map((q, i) => (
            <button
              key={i}
              onClick={() => onFollow(q)}
              className="mr-2 rounded-xl border px-3 py-2 text-left hover:bg-teal-500/5"
            >
              {q}
            </button>
          ))}
        </div>
      )}
    </article>
  );
}
export function AiDesk({ processingMode }: { processingMode: AiProcessingMode }) {
  const [persona, setPersona] = useState("knowledge"),
    [language, setLanguage] = useState("en"),
    [difficulty, setDifficulty] = useState("intermediate"),
    [question, setQuestion] = useState(""),
    [busy, setBusy] = useState(false),
    [turns, setTurns] = useState<Turn[]>([]),
    [error, setError] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);
  const [saved, setSaved] = useState<SavedThread[]>([]),
    [saveHistory, setSaveHistory] = useState(false),
    [thread, setThread] = useState<{ id: string; revision: number } | null>(null);
  async function refreshHistory() {
    const r = await fetch("/api/azkar/conversations", { cache: "no-store" });
    if (r.ok) setSaved(await r.json());
  }
  useEffect(() => {
    let active = true;
    fetch("/api/azkar/conversations", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : []))
      .then((x) => {
        if (active) setSaved(x);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  async function openHistory(id: string) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/azkar/conversations?id=" + encodeURIComponent(id), {
        cache: "no-store",
      });
      if (!r.ok) throw Error("Saved conversation unavailable");
      const x = await r.json();
      setThread({ id: x.id, revision: x.revision });
      setTurns(x.turns);
      setSaveHistory(true);
      setQuestion("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to open conversation");
    } finally {
      setBusy(false);
    }
  }
  async function deleteHistory() {
    if (!thread || busy) return;
    setBusy(true);
    try {
      const r = await fetch("/api/azkar/conversations?id=" + encodeURIComponent(thread.id), {
        method: "DELETE",
      });
      if (!r.ok) throw Error("Unable to delete conversation");
      setThread(null);
      setTurns([]);
      setSaveHistory(false);
      await refreshHistory();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setBusy(false);
    }
  }
  function follow(q: string) {
    setQuestion(q);
    input.current?.focus();
    input.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  async function ask(q = question) {
    if (busy || q.trim().length < 4) return;
    setBusy(true);
    setError("");
    try {
      const context = turns
        .slice(-2)
        .map((t) => t.question + "\n" + t.result.structured.summary)
        .join("\n")
        .slice(-2200);
      const r = await fetch("/api/azkar/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          persona,
          language,
          difficulty,
          question: q,
          confirmProcessing: true,
          confirmExternal: true,
          context,
          saveConversation: saveHistory,
          threadId: saveHistory ? (thread?.id ?? null) : null,
          threadRevision: thread?.revision ?? 0,
        }),
      });
      const data = await r.json();
      if (!r.ok) throw Error(data.error);
      setTurns((old) => [
        ...old,
        {
          id: data.conversation?.turnId ?? crypto.randomUUID(),
          question: q,
          result: data,
          persona,
        },
      ]);
      if (data.conversation) {
        setThread({ id: data.conversation.id, revision: data.conversation.revision });
        await refreshHistory();
      }
      setQuestion("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to complete request");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="mx-auto max-w-4xl space-y-6 pb-8">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-teal-700 dark:text-teal-300">
            AZKAR Intelligence
          </p>
          <h1 className="mt-2 text-3xl font-bold">Your Halal intelligence workspace</h1>
          <p className="mt-2 text-sm opacity-75">
            Five-provider specialist intelligence, grounded in the AZKAR regulatory knowledge base.
          </p>
          <Link
            href="/knowledge"
            className="mt-3 inline-block text-sm font-medium text-tq-ok underline"
          >
            Explore the AZKAR regulatory knowledge base
          </Link>
        </div>
        <button
          disabled={busy}
          onClick={() => {
            setTurns([]);
            setQuestion("");
            setError("");
            setThread(null);
            setSaveHistory(false);
          }}
          className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm"
        >
          <MessageSquare size={16} /> New conversation
        </button>
      </header>
      <section className="flex flex-wrap items-center gap-3 rounded-xl border p-3 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={saveHistory}
            disabled={busy || !!thread || turns.length > 0}
            onChange={(e) => setSaveHistory(e.target.checked)}
          />
          Save this new conversation
        </label>
        <select
          aria-label="Saved conversations"
          className="max-w-full rounded border bg-transparent p-2"
          value={thread?.id ?? ""}
          disabled={busy}
          onChange={(e) => {
            if (e.target.value) void openHistory(e.target.value);
          }}
        >
          <option value="">Open saved conversation</option>
          {saved.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title}
            </option>
          ))}
        </select>
        {thread && (
          <button
            className="rounded border px-3 py-2"
            disabled={busy}
            onClick={() => {
              if (window.confirm("Delete this saved conversation and its messages?"))
                void deleteHistory();
            }}
          >
            Delete conversation
          </button>
        )}
        <p className="w-full text-xs opacity-70">
          Saving is optional; saved chats expire 30 days after the last saved turn. Expired chats
          are removed during history access. Deletion applies to AZKAR storage; it does not delete
          any records retained by an external provider if one was used.
        </p>
      </section>
      <AiQualificationLab />
      <div className="grid gap-3 sm:grid-cols-3">
        {modes.map(({ id, title, desc, Icon }) => (
          <button
            key={id}
            disabled={busy}
            aria-pressed={persona === id}
            onClick={() => setPersona(id)}
            className={
              "space-y-2 rounded-2xl border p-4 text-left transition " +
              (persona === id ? "border-teal-600 bg-teal-500/10" : "hover:bg-slate-500/5")
            }
          >
            <Icon size={20} />
            <strong className="block text-sm">{title}</strong>
            <p className="text-xs opacity-75">{desc}</p>
          </button>
        ))}
      </div>
      {!turns.length && (
        <section className="space-y-3 rounded-2xl border p-5">
          <h2 className="font-semibold">Start with a practical question</h2>
          {[
            "How do I prepare a Halal readiness roadmap for a warehouse?",
            "Explain the difference between HAS and IHCS.",
            "What evidence should I prepare for an internal Halal audit?",
          ].map((q) => (
            <button
              onClick={() => follow(q)}
              key={q}
              className="block w-full rounded-xl border px-4 py-2 text-left text-sm hover:bg-teal-500/5"
            >
              {q}
            </button>
          ))}
        </section>
      )}
      {turns.map((t) => (
        <section className="space-y-5 border-b pb-6" key={t.id}>
          <div className="ml-auto max-w-[85%] rounded-2xl bg-slate-500/10 px-4 py-3 text-sm whitespace-pre-wrap">
            {t.question}
          </div>
          <Answer turn={t} onFollow={follow} />
        </section>
      ))}
      {busy && (
        <p role="status" className="flex items-center gap-2 text-sm">
          <RefreshCw size={16} className="animate-spin" />{" "}
          {processingMode === "retrieval"
            ? "Retrieving authorized evidence…"
            : "Retrieving evidence and composing your response…"}
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-xl border border-red-500/40 p-3 text-sm">
          {error}
        </p>
      )}
      <section className="space-y-3 rounded-2xl border p-4 shadow-sm">
        <div className="flex flex-wrap gap-2 text-xs">
          <label>
            Language{" "}
            <select
              className="rounded-lg border bg-transparent p-2"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="en">English</option>
              <option value="ms">Bahasa Melayu</option>
              <option value="ar">Arabic</option>
              <option value="zh">Chinese</option>
            </select>
          </label>
          <label>
            Level{" "}
            <select
              className="rounded-lg border bg-transparent p-2"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              {["beginner", "intermediate", "advanced"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
        <label className="sr-only" htmlFor="azkar-question">
          Ask AZKAR
        </label>
        <textarea
          id="azkar-question"
          ref={input}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              void ask();
            }
          }}
          placeholder="Ask a question or describe an anonymized scenario…"
          rows={4}
          maxLength={3000}
          className="w-full resize-y rounded-xl bg-transparent p-3 text-sm outline-none focus:ring-2 focus:ring-teal-500"
        />
        <div className="flex items-end justify-between gap-3">
          <p className="max-w-xl text-xs opacity-80">
            {processingMode === "hybrid"
              ? "Sending a question automatically selects a configured AI provider by task and availability. Your question and short public-source excerpts may be sent to hosted providers; private records and chat history remain local. Avoid entering confidential or personal details."
              : "AZKAR uses the configured processing mode and authorized evidence."}
          </p>
          <button
            aria-label="Send question"
            onClick={() => ask()}
            disabled={busy || question.trim().length < 4}
            className="rounded-full bg-teal-700 p-3 text-white disabled:opacity-40"
          >
            <ArrowUp size={20} />
          </button>
        </div>
        <p className="text-xs opacity-60">
          {question.length}/3000 · Ctrl+Enter to send ·{" "}
          {saveHistory ? "Saved conversation enabled" : "Conversation retained in this page only"}
        </p>
      </section>
    </main>
  );
}
