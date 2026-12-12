"use client";
import { useState } from "react";
import { findFiqhReferences } from "@/lib/domain/azkar-fiqh-reference";
export function FiqhReferenceDesk() {
  const [query, setQuery] = useState("");
  const rows = findFiqhReferences(query);
  return (
    <section className="space-y-4 rounded-xl border border-tq-ln p-5">
      <header>
        <h2 className="text-xl font-bold">Fiqh, fatwa and Shariah reference desk</h2>
        <p className="mt-1 text-sm text-tq-mut">
          Offline searchable authority register and practical study prompts. Original source text is
          accessed at the publisher. No religious ruling is generated from this register.
        </p>
      </header>
      <label className="block text-sm font-medium">
        Search source, topic or jurisdiction
        <input
          className="mt-1 block w-full rounded border bg-tq-bg p-2"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. gelatin, alcohol, gazette"
        />
      </label>
      <p role="status" className="text-sm">
        {rows.length} references
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        {rows.map((r) => (
          <article className="space-y-2 rounded-lg border border-tq-ln p-4" key={r.id}>
            <h3 className="font-semibold">{r.topic}</h3>
            <p className="text-xs">
              {r.authority} · {r.jurisdiction}
            </p>
            <p className="text-xs text-tq-mut">
              {r.kind} · {r.locator}
            </p>
            <p className="text-sm">{r.exercise}</p>
            <a className="text-sm underline" href={r.url} target="_blank" rel="noreferrer">
              Open authoritative source
            </a>
          </article>
        ))}
      </div>
      <p className="text-xs text-tq-mut">
        Curated starter register, not a complete national or four-madhhab corpus. Verify effective
        date, gazettement and current applicability before operational use. No unverified text is
        fed into the regulatory AI.
      </p>
    </section>
  );
}
