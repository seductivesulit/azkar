"use client";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Copy } from "lucide-react";
type Part = {
  title: string;
  kind: string;
  sha256: string;
  part: number;
  total: number;
  content: string;
  startLine: number;
  endLine: number;
};
export function SourceReader({ id, startLine }: { id: string; startLine?: number }) {
  const [part, setPart] = useState<number | null>(null),
    [data, setData] = useState<Part | null>(null),
    [error, setError] = useState(""),
    [jump, setJump] = useState(""),
    [notice, setNotice] = useState("");
  useEffect(() => {
    let active = true;
    const param = part === null && startLine ? "&line=" + startLine : "&part=" + (part ?? 0);
    fetch("/api/azkar/source-content?id=" + encodeURIComponent(id) + param, { cache: "no-store" })
      .then(async (r) => {
        const x = await r.json();
        if (!r.ok) throw Error(x.error);
        return x;
      })
      .then((x) => {
        if (active) {
          setData(x);
          setError("");
          setJump(String(x.part + 1));
          setNotice("");
        }
      })
      .catch((e) => {
        if (active) {
          setData(null);
          setError(e.message);
        }
      });
    return () => {
      active = false;
    };
  }, [id, part, startLine]);
  async function copy() {
    if (!data) return;
    try {
      await navigator.clipboard.writeText(
        data.title +
          " · lines " +
          data.startLine +
          "–" +
          data.endLine +
          " · SHA-256 " +
          data.sha256 +
          "\n\n" +
          data.content,
      );
      setNotice("Passage copied.");
    } catch {
      setNotice("Clipboard unavailable; select the passage text instead.");
    }
  }
  return (
    <section id="source-reader" className="azkar-panel space-y-3 scroll-mt-6">
      <div className="flex flex-wrap justify-between gap-2">
        <h3 className="text-lg font-semibold">Source reader</h3>
        {data && (
          <button onClick={copy} className="azkar-chip">
            <Copy size={15} /> Copy passage
          </button>
        )}
      </div>
      {error ? (
        <p role="alert" className="text-sm">
          {error}
        </p>
      ) : !data ? (
        <p role="status" className="text-sm">
          Loading source…
        </p>
      ) : (
        <>
          <p className="text-xs text-tq-mut">
            {data.kind} · Part {data.part + 1} of {data.total} · Lines {data.startLine}–
            {data.endLine}
          </p>
          <pre
            tabIndex={0}
            className="max-h-[58vh] overflow-auto whitespace-pre-wrap break-words rounded-lg bg-tq-sub p-4 font-sans text-sm leading-7"
          >
            {data.content}
          </pre>
          <div className="flex flex-wrap items-center gap-2">
            <button
              disabled={data.part === 0}
              onClick={() => setPart(data.part - 1)}
              className="azkar-chip"
            >
              <ChevronLeft size={16} /> Previous
            </button>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const n = Number(jump);
                if (Number.isInteger(n) && n >= 1 && n <= data.total) setPart(n - 1);
              }}
              className="flex gap-2 items-center"
            >
              <label className="text-xs">
                Go to part{" "}
                <input
                  aria-label="Source part number"
                  type="number"
                  min={1}
                  max={data.total}
                  value={jump}
                  onChange={(e) => setJump(e.target.value)}
                  className="w-20 rounded border border-tq-ln bg-tq-over p-2"
                />
              </label>
              <button className="azkar-chip" type="submit">
                Go
              </button>
            </form>
            <button
              disabled={data.part + 1 >= data.total}
              onClick={() => setPart(data.part + 1)}
              className="azkar-chip"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
          {notice && (
            <p role="status" className="text-xs">
              {notice}
            </p>
          )}
        </>
      )}
    </section>
  );
}
