"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
type Notice = {
  id: string;
  title: string;
  description: string;
  category: string;
  due: string;
  priority: string;
  href: string;
  read: boolean;
};
export function NotificationDesk() {
  const [items, setItems] = useState<Notice[]>([]),
    [unreadOnly, setUnread] = useState(false),
    [category, setCategory] = useState("all"),
    [busy, setBusy] = useState(false),
    [msg, setMsg] = useState(""),
    [loaded, setLoaded] = useState(false);
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kuala_Lumpur",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  async function refresh() {
    const r = await fetch("/api/azkar/notifications", { cache: "no-store" });
    if (!r.ok) throw Error("Unable to load notifications");
    setItems(await r.json());
    setLoaded(true);
  }
  useEffect(() => {
    let active = true;
    fetch("/api/azkar/notifications", { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw Error("Unable to load notifications");
        return r.json();
      })
      .then((x) => {
        if (active) {
          setItems(x);
          setLoaded(true);
        }
      })
      .catch((e) => {
        if (active) {
          setMsg(e.message);
          setLoaded(true);
        }
      });
    return () => {
      active = false;
    };
  }, []);
  async function mark(ids: string[]) {
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch("/api/azkar/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      if (!r.ok) throw Error("Unable to update notifications");
      await refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Request failed");
    } finally {
      setBusy(false);
    }
  }
  const rows = items.filter(
      (x) => (!unreadOnly || !x.read) && (category === "all" || x.category === category),
    ),
    overdue = items.filter((x) => x.due && x.due < today).length;
  return (
    <main className="mx-auto max-w-6xl space-y-5">
      <header className="rounded-2xl bg-teal-950 p-6 text-white">
        <p className="text-xs tracking-widest text-teal-200">AZKAR / OPERATIONS</p>
        <h1 className="mt-2 text-3xl font-bold">Notifications & compliance calendar</h1>
        <p className="mt-2 text-sm">
          Actions and upcoming obligations derived from your actual task, review and operational
          records.
        </p>
      </header>
      {msg && (
        <p role="alert" className="rounded border p-3">
          {msg}
        </p>
      )}
      <div className="grid grid-cols-3 gap-3">
        {[
          ["Active", items.length],
          ["Unread", items.filter((x) => !x.read).length],
          ["Overdue", overdue],
        ].map(([k, n]) => (
          <div className="rounded-xl border p-4" key={k}>
            <p className="text-sm">{k}</p>
            <strong className="text-2xl">{n}</strong>
          </div>
        ))}
      </div>
      <section className="space-y-3 rounded-xl border p-4">
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-sm">
            Category{" "}
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded border bg-transparent p-2"
            >
              <option value="all">All</option>
              {[...new Set(items.map((x) => x.category))].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="flex gap-2 text-sm">
            <input
              type="checkbox"
              checked={unreadOnly}
              onChange={(e) => setUnread(e.target.checked)}
            />
            Unread only
          </label>
          <button
            className="rounded border px-3 py-2 text-sm disabled:opacity-40"
            disabled={busy || !rows.some((x) => !x.read)}
            onClick={() => mark(rows.filter((x) => !x.read).map((x) => x.id))}
          >
            Mark visible as read
          </button>
          <Link
            className="rounded border px-3 py-2 text-sm"
            href="/api/azkar/notifications?format=ics"
            prefetch={false}
            download
          >
            Export calendar (.ics)
          </Link>
          <button
            className="rounded border px-3 py-2 text-sm"
            disabled={busy}
            onClick={() => {
              setBusy(true);
              refresh()
                .catch((e) => setMsg(e.message))
                .finally(() => setBusy(false));
            }}
          >
            Refresh
          </button>
        </div>
        <div className="divide-y">
          {!loaded ? (
            <p>Loading…</p>
          ) : !rows.length ? (
            <p className="py-4 text-sm">No matching notifications.</p>
          ) : (
            rows.map((n) => (
              <div key={n.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={n.href} className="font-semibold underline underline-offset-2">
                      {n.title}
                    </Link>
                    {!n.read && (
                      <span className="rounded-full bg-teal-500/10 px-2 py-0.5 text-xs">
                        Unread
                      </span>
                    )}
                  </div>
                  <p className="text-sm">
                    {n.category} · {n.description}
                  </p>
                  <p className="text-xs opacity-75">
                    {n.priority} priority
                    {n.due ? " · " + n.due + (n.due < today ? " · overdue" : "") : ""}
                  </p>
                </div>
                {!n.read && (
                  <button
                    className="rounded border px-2 py-1 text-xs"
                    disabled={busy}
                    onClick={() => mark([n.id])}
                  >
                    Mark read
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </section>
      <section className="rounded-xl border p-4">
        <h2 className="font-semibold">Upcoming dates</h2>
        {[...new Set(items.filter((x) => x.due >= today).map((x) => x.due))].sort().map((date) => (
          <div key={date} className="border-b py-3">
            <strong>{date}</strong>
            {items
              .filter((x) => x.due === date)
              .map((x) => (
                <p key={x.id} className="text-sm">
                  <Link href={x.href} className="underline">
                    {x.title}
                  </Link>{" "}
                  · {x.category}
                </p>
              ))}
          </div>
        ))}
      </section>
    </main>
  );
}
