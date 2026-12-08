"use client";
import { useState } from "react";
import Link from "next/link";
type Entry = {
  source: string;
  sha256: string;
  originalAvailable: boolean;
  bytes: number;
  duplicateOf?: string | null;
};
type Result = { source: string; status: string; id: string; replacement?: string };
type Data = {
  originalAccess: boolean;
  files: number;
  unique: number;
  inventory: Entry[];
  results: Result[];
};
export function SourceInventory() {
  const [data, setData] = useState<Data | null>(null),
    [q, setQ] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function load() {
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/azkar/source-inventory", { cache: "no-store" });
      if (!r.ok) throw Error("Inventory unavailable");
      setData(await r.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Inventory unavailable");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="rounded-xl border border-tq-ln p-5 space-y-3">
      <div className="flex flex-wrap justify-between gap-3">
        <div>
          <h2 className="font-semibold">Local source acquisition inventory</h2>
          <p className="text-sm text-tq-mut">
            Review original file provenance, duplicates and extraction exceptions. Authorized
            organizations can open the original documents, including scanned references.
          </p>
        </div>
        <button
          className="rounded-lg border border-tq-ln px-3 py-2 text-sm"
          disabled={busy}
          onClick={load}
        >
          {busy ? "Loading…" : data ? "Refresh inventory" : "Load inventory"}
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      {data && (
        <>
          <p className="text-sm">
            {data.files} files · {data.unique} distinct SHA-256 fingerprints
          </p>
          <input
            aria-label="Filter inventory"
            className="w-full rounded border border-tq-ln bg-tq-over p-2"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter by file or folder"
          />
          <div className="max-h-96 overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="p-2 text-left">Source file</th>
                  <th className="p-2 text-left">Acquisition status</th>
                  <th className="p-2 text-left">Original</th>
                </tr>
              </thead>
              <tbody>
                {data.inventory
                  .filter((x) => x.source.toLowerCase().includes(q.toLowerCase()))
                  .map((x) => (
                    <tr key={x.source} className="border-t border-tq-ln">
                      <td className="break-all p-2">{x.source}</td>
                      <td className="p-2">
                        {x.duplicateOf
                          ? "Duplicate"
                          : (data.results.find((r) => r.source === x.source)?.status ??
                            "Inventoried; not indexed")}
                        {data.results.find((r) => r.source === x.source)?.replacement && (
                          <p className="break-all text-xs text-tq-mut">
                            Converted to:{" "}
                            {data.results.find((r) => r.source === x.source)?.replacement}
                          </p>
                        )}
                      </td>
                      <td className="p-2">
                        {x.originalAvailable ? (
                          <Link
                            href={"/api/azkar/source-original?sha256=" + x.sha256}
                            prefetch={false}
                            download
                            className="underline text-tq-ok"
                          >
                            Open file
                          </Link>
                        ) : (
                          <span className="text-xs text-tq-mut">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
