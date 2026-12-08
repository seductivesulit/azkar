"use client";
import { useEffect, useState } from "react";
import { catalogue, type Mode } from "@/lib/domain/preparation";
type Evidence = { id: string; requirementId: string; name: string; size: number; sha256: string };
export function EvidencePanel({ mode, caseId = "default" }: { mode: Mode; caseId?: string }) {
  const [files, setFiles] = useState<Evidence[]>([]),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [requirement, setRequirement] = useState(catalogue[0].id);
  const endpoint = "/api/preparation/evidence?mode=" + mode + "&case=" + encodeURIComponent(caseId);
  useEffect(() => {
    let stopped = false;
    fetch(endpoint, { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((data) => {
        if (!stopped) setFiles(data);
      })
      .catch(() => {
        if (!stopped) setMessage("Unable to load evidence.");
      });
    return () => {
      stopped = true;
    };
  }, [endpoint]);
  async function upload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setMessage("");
    try {
      const r = await fetch(endpoint, { method: "POST", body: data });
      const item = await r.json();
      if (!r.ok) throw Error(item.error);
      setFiles((old) => [...old, item]);
      form.reset();
      setRequirement(catalogue[0].id);
      setMessage("Evidence uploaded.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }
  async function remove(id: string) {
    if (!window.confirm("Remove this evidence attachment?")) return;
    setBusy(true);
    try {
      const r = await fetch(endpoint + "&id=" + encodeURIComponent(id), { method: "DELETE" });
      const data = await r.json();
      if (!r.ok || data.removed !== 1) throw Error("Removal failed");
      setFiles((old) => old.filter((f) => f.id !== id));
    } catch {
      setMessage("Removal failed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="rounded-xl border border-slate-400/30 p-4 space-y-3">
      <h2 className="text-xl font-semibold">Supporting evidence attachments</h2>
      <p className="text-sm">
        PDF, PNG or JPEG; 10 MB per file, 50 MB per workspace. Attachments are included in the
        workspace ZIP.
      </p>
      <form onSubmit={upload} className="grid gap-3">
        <label>
          Requirement
          <select
            name="requirementId"
            className="w-full rounded border p-2 bg-transparent"
            value={requirement}
            onChange={(e) => setRequirement(e.target.value)}
          >
            {catalogue.map((r) => (
              <option value={r.id} key={r.id}>
                {r.id}. {r.title}
              </option>
            ))}
          </select>
        </label>
        <input name="file" type="file" accept=".pdf,.png,.jpg,.jpeg" required />
        <button
          className="rounded bg-teal-700 px-4 py-2 text-white disabled:opacity-50"
          disabled={busy}
        >
          Attach evidence
        </button>
      </form>
      {message && <p role="status">{message}</p>}
      <div className="divide-y divide-slate-400/30">
        {files.map((f) => (
          <div key={f.id} className="py-2 flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <p className="break-all text-sm font-medium">
                #{f.requirementId} · {f.name}
              </p>
              <p className="text-xs break-all">
                {Math.round(f.size / 1024)} KB · SHA-256 {f.sha256}
              </p>
              <p className="text-xs">Evidence ID: {f.id}</p>
            </div>
            <button
              disabled={busy}
              className="rounded border px-2 py-1 text-sm"
              onClick={() => remove(f.id)}
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
