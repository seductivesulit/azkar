"use client";
import { useState } from "react";
export function TelegramPairing({ initialLinked }: { initialLinked: boolean }) {
  const [linked, setLinked] = useState(initialLinked);
  const [code, setCode] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  async function submit(action: "link" | "unlink") {
    setBusy(true);
    setNotice("");
    try {
      const r = await fetch("/api/azkar/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, code, confirm }),
      });
      const b = await r.json();
      if (!r.ok) throw Error(b.error || "Request failed");
      setLinked(b.linked);
      setCode("");
      setConfirm(false);
      setNotice(
        b.linked ? "Your Telegram account is linked." : "Telegram access has been revoked.",
      );
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Request failed");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="mx-auto max-w-3xl space-y-5">
      <header className="rounded-2xl border border-tq-ln bg-tq-card p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-tq-mut">
          AZKAR · Digital service channels
        </p>
        <h1 className="mt-2 text-2xl font-bold">Telegram account connection</h1>
        <p className="mt-2 text-sm text-tq-mut">
          Connect your own private conversation to access personal activity totals. Detailed records
          and regulated actions remain in the authenticated web platform.
        </p>
        <p className="mt-4 font-semibold">{linked ? "Connected" : "Not connected"}</p>
      </header>
      <div className="space-y-4 rounded-2xl border border-tq-ln p-6">
        {linked ? (
          <button
            disabled={busy}
            className="rounded-lg border border-tq-ln px-4 py-2 font-semibold"
            onClick={() => submit("unlink")}
          >
            Disconnect Telegram
          </button>
        ) : (
          <>
            <ol className="list-decimal space-y-2 pl-5 text-sm">
              <li>
                Open your own private chat with{" "}
                <a
                  className="font-semibold underline"
                  href="https://t.me/adzkar_bot"
                  target="_blank"
                  rel="noreferrer"
                >
                  @adzkar_bot
                </a>
                .
              </li>
              <li>Send /link and copy the single-use pairing code. It expires in five minutes.</li>
              <li>Paste the code below. Never enter a code received from another person.</li>
            </ol>
            <label className="block text-sm font-semibold" htmlFor="pairing-code">
              Pairing code
            </label>
            <input
              id="pairing-code"
              autoComplete="off"
              spellCheck={false}
              maxLength={32}
              className="w-full rounded-lg border border-tq-ln bg-tq-bg p-3 font-mono"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <label className="flex gap-2 text-sm">
              <input
                type="checkbox"
                checked={confirm}
                onChange={(e) => setConfirm(e.target.checked)}
              />
              I confirm this code came from my own Telegram conversation and permit AZKAR to return
              my personal activity totals to that conversation.
            </label>
            <button
              disabled={busy || !confirm || !/^([a-f0-9]{32})$/i.test(code.trim())}
              onClick={() => submit("link")}
              className="rounded-lg bg-teal-700 px-4 py-2 font-semibold text-white disabled:opacity-50"
            >
              Connect my Telegram account
            </button>
          </>
        )}
        <p role="status" className="text-sm">
          {notice}
        </p>
      </div>
    </section>
  );
}
