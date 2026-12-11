import { retrieveDetailed } from "../src/lib/data/azkar-knowledge";
import {
  specialistIds,
  specialistLabels,
  type Specialist,
} from "../src/lib/domain/azkar-specialist-prompts";
import { publicEvidence, safeQuestion } from "../src/lib/ai/governance/operational-policy";
import { runOperational } from "../src/lib/ai/orchestration/operational";
import { createAiLedger } from "../src/lib/ai/orchestration/quota-store";
import { prisma } from "../src/lib/db";
import { mkdir, readFile, writeFile, rename, open, unlink } from "node:fs/promises";
import path from "node:path";

const commands = [
  { command: "start", description: "Start AZKAR public halal guidance" },
  { command: "help", description: "Commands and usage" },
  { command: "ask", description: "Ask a public regulatory question" },
  { command: "specialists", description: "List available AZKAR specialists" },
  { command: "privacy", description: "Privacy and service limitations" },
  { command: "web", description: "Access the authenticated web platform" },
];
const guide =
  "AZKAR | Global Halal Supply Chain Limited HK\n\nAsk public halal regulatory questions in a private chat.\n/ask [specialist] question — grounded source retrieval.\n/specialists — available specialists.\n/web — web platform access.\n/privacy — data handling.\n\nDo not submit personal data, confidential records, proprietary formulations or certificates. This service is not an official certification decision.";
const privacy =
  "Telegram processes messages sent to this bot. AZKAR does not persist message content or chat history in this worker. Public regulatory retrieval only; no access to tenant records or certification actions. Hosted AI, when separately enabled, receives only the public question and eligible public excerpts. Do not send confidential or personal information.";
type Message = {
  chat?: { id: number; type: string };
  from?: { id: number; is_bot?: boolean };
  text?: string;
};
type Update = { update_id: number; message?: Message };
type Query = { persona: Specialist; question: string };
type Handler = (q: Query) => Promise<string>;

export function parseQuestion(input: string): Query {
  const text = input.replace(/^\/ask(?:@adzkar_bot)?(?:\s+|$)/i, "").trim();
  const first = text.split(/\s+/, 1)[0]?.toLowerCase();
  return specialistIds.includes(first as Specialist)
    ? { persona: first as Specialist, question: text.slice(first.length).trim() }
    : { persona: "knowledge", question: text };
}
export async function reply(message: Message, query: Handler): Promise<string | null> {
  if (
    message.chat?.type !== "private" ||
    message.from?.is_bot ||
    !message.from ||
    !Number.isSafeInteger(message.chat.id) ||
    message.chat.id !== message.from.id
  )
    return null;
  if (typeof message.text !== "string")
    return "Please send a text question. Attachments are not accepted.";
  const text = message.text.trim();
  const cmd = text.split(/\s+/, 1)[0].split("@")[0].toLowerCase();
  if (cmd === "/start" || cmd === "/help") return guide;
  if (cmd === "/privacy") return privacy;
  if (cmd === "/specialists")
    return (
      "AZKAR specialists:\n" +
      specialistIds.map((id) => id + " — " + specialistLabels[id]).join("\n") +
      "\n\nExample: /ask has What is a Halal Assurance System?"
    );
  if (cmd === "/web") {
    const url = process.env.AZKAR_TELEGRAM_WEB_URL;
    return url && /^https:\/\/[a-z0-9.-]+(?::443)?(?:\/[^\s]*)?$/i.test(url)
      ? "Sign in to AZKAR for authenticated workflows:\n" + url
      : "Use your existing authenticated AZKAR web application for tenant workflows. Public Telegram service does not link or modify accounts.";
  }
  if (text.startsWith("/") && cmd !== "/ask") return "Unknown command. Use /help.";
  const q = parseQuestion(text);
  if (q.question.length < 4 || q.question.length > 1200)
    return "Enter a public question between 4 and 1,200 characters.";
  if (!safeQuestion(q.question))
    return "Please remove personal, confidential or credential information and ask a general public question.";
  return query(q);
}

const ledger = createAiLedger(prisma);
const recent = new Map<number, { minute: number; count: number }>();
function rateAllowed(id: number) {
  const minute = Math.floor(Date.now() / 60000);
  if (recent.size >= 5000) for (const [k, v] of recent) if (v.minute !== minute) recent.delete(k);
  if (recent.size >= 5000 && !recent.has(id)) return false;
  const old = recent.get(id);
  const count = old?.minute === minute ? old.count + 1 : 1;
  recent.set(id, { minute, count });
  return count <= 3;
}
export async function answer(q: Query) {
  const retrieval = await retrieveDetailed(
    q.question,
    6,
    {},
    (p) => publicEvidence([{ ...p, number: 1 }]).length > 0,
    false,
  );
  const refs = retrieval.passages.map((p, i) => ({ ...p, number: i + 1 }));
  const evidence = publicEvidence(refs);
  if (!evidence.length)
    return "No matching authorized public source was found. Check the current official requirements at https://www.halal.gov.my/ and https://www.islam.gov.my/.";
  let guidance =
    "Relevant public source excerpts are below. Verify the current edition, amendments, scheme and applicability.";
  let used = "AZKAR public regulatory retrieval";
  // Hosted generation requires explicit operator opt-in; quotas and approved public-only routing are shared with AZKAR.
  if (process.env.AZKAR_TELEGRAM_HOSTED === "1") {
    try {
      const r = await runOperational({
        mode: "hybrid",
        persona: q.persona,
        question: q.question,
        language: "English",
        level: "intermediate",
        references: refs,
        env: process.env,
        reserve: ledger.reserveQuota,
        audit: ledger.auditEvaluation,
      });
      if (r.answer && "provider" in r) {
        guidance = r.answer.guidance;
        used = String(r.provider) + " / " + String(r.model);
      }
    } catch {
      /* remain grounded in public retrieval */
    }
  }
  const citations = evidence
    .map((e) => {
      const p = refs.find((p) => p.number === e.number)!;
      return (
        "[" +
        e.number +
        "] " +
        p.title.slice(0, 160) +
        "\n" +
        p.locator.slice(0, 120) +
        "\n" +
        e.text +
        "\n" +
        p.url
      );
    })
    .join("\n\n");
  return (
    specialistLabels[q.persona] +
    "\n\n" +
    guidance +
    "\n\n" +
    citations +
    "\n\nMode: " +
    used +
    "\nNot an official certification determination."
  ).slice(0, 3950);
}

async function main() {
  if (process.argv.includes("--self-test")) {
    const result = await answer({
      persona: "has",
      question: "Halal Assurance System HAS policy and internal halal committee",
    });
    if (!result.includes("[1]") || !result.includes("https://"))
      throw Error("PUBLIC_RETRIEVAL_TEST_FAILED");
    console.log("PASS Telegram public source retrieval (citation present)");
    return;
  }
  const token = process.env.AZKAR_TELEGRAM_BOT_TOKEN;
  if (!token || !/^\d{6,15}:[A-Za-z0-9_-]{25,80}$/.test(token))
    throw Error("TELEGRAM_TOKEN_MISSING");
  const stateDir =
    process.env.AZKAR_TELEGRAM_STATE_DIR || path.join(process.cwd(), ".telegram-local");
  await mkdir(stateDir, { recursive: true });
  const lock = path.join(stateDir, "worker.lock");
  const handle = await open(lock, "wx");
  const offsetFile = path.join(stateDir, "offset.json");
  let stopping = false;
  for (const signal of ["SIGINT", "SIGTERM"] as const)
    process.on(signal, () => {
      stopping = true;
    });
  const api = async (method: string, payload: unknown, timeout = 15000) => {
    const res = await fetch("https://api.telegram.org/bot" + token + "/" + method, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      redirect: "error",
      signal: AbortSignal.timeout(timeout),
    });
    const data = await res.json();
    if (!res.ok || data.ok !== true) throw Error("TELEGRAM_API_" + res.status + "_" + method);
    return data.result;
  };
  try {
    const me = await api("getMe", {});
    if (me.username?.toLowerCase() !== "adzkar_bot") throw Error("TELEGRAM_BOT_IDENTITY_MISMATCH");
    const hook = await api("getWebhookInfo", {});
    if (hook.url) throw Error("TELEGRAM_EXISTING_WEBHOOK");
    await api("setMyCommands", { commands });
    await api("setMyDescription", {
      description:
        "AZKAR public halal regulatory knowledge and specialist guidance. Ask about certification preparation, HAS, logistics, ingredients and audit. Public information only; no confidential documents.",
    });
    await api("setMyShortDescription", {
      short_description: "AZKAR halal regulatory knowledge and specialist guidance.",
    });
    let offset = 0;
    try {
      const v = JSON.parse(await readFile(offsetFile, "utf8"));
      if (Number.isSafeInteger(v.offset) && v.offset >= 0) offset = v.offset;
    } catch {}
    console.log(
      JSON.stringify({
        status: "READY",
        bot: me.username,
        transport: "long-polling",
        publicOnly: true,
        hosted: process.env.AZKAR_TELEGRAM_HOSTED === "1",
      }),
    );
    let failures = 0;
    while (!stopping) {
      try {
        const updates: Update[] = await api(
          "getUpdates",
          { offset, timeout: 25, limit: 10, allowed_updates: ["message"] },
          35000,
        );
        failures = 0;
        for (const update of updates) {
          if (!Number.isSafeInteger(update.update_id) || update.update_id < offset) continue;
          const m = update.message;
          // Persist receipt before processing: at-most-once delivery; no stored message text.
          offset = update.update_id + 1;
          await writeFile(offsetFile + ".tmp", JSON.stringify({ offset }), { mode: 0o600 });
          await rename(offsetFile + ".tmp", offsetFile);
          if (!m || m.chat?.type !== "private" || m.from?.is_bot || m.from?.id !== m.chat.id)
            continue;
          if (!rateAllowed(m.chat.id)) continue;
          let text: string | null;
          try {
            text = await reply(m, answer);
          } catch {
            text = "AZKAR could not retrieve a verified public answer. Try again shortly.";
          }
          if (text)
            await api("sendMessage", {
              chat_id: m.chat.id,
              text: text.slice(0, 3950),
              link_preview_options: { is_disabled: true },
            });
          console.log(JSON.stringify({ status: "UPDATE_PROCESSED", updateId: update.update_id }));
        }
      } catch (e) {
        const code =
          e instanceof Error && /^TELEGRAM_API_\d+_[A-Za-z]+$/.test(e.message)
            ? e.message
            : "TELEGRAM_TRANSPORT_ERROR";
        console.error(code);
        if (code.includes("_401_") || code.includes("_409_")) throw Error(code);
        await new Promise((resolve) =>
          setTimeout(resolve, Math.min(60000, 1000 * 2 ** Math.min(++failures, 6))),
        );
      }
    }
  } finally {
    await handle.close();
    await unlink(lock).catch(() => {});
    await prisma.$disconnect();
  }
}
if (process.argv[1] && path.basename(process.argv[1]) === "telegram-bot.ts")
  main().catch((e) => {
    console.error(
      e instanceof Error && /^[A-Z0-9_]+$/.test(e.message) ? e.message : "TELEGRAM_WORKER_FAILED",
    );
    process.exitCode = 1;
  });
