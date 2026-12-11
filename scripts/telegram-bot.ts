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
import { curricula } from "../src/lib/domain/azkar-curriculum";
import { taskContracts } from "../src/lib/ai/governance/task-contracts";
import { selectGroundedExtracts } from "../src/lib/ai/orchestration/local-grounded";
import { mkdir, readFile, writeFile, rename, open, unlink } from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";

const commands = [
  { command: "start", description: "Start AZKAR public halal guidance" },
  { command: "help", description: "Commands and usage" },
  { command: "ask", description: "Ask a public regulatory question" },
  { command: "specialists", description: "List available AZKAR specialists" },
  { command: "privacy", description: "Privacy and service limitations" },
  { command: "web", description: "Access the authenticated web platform" },
  { command: "menu", description: "AZKAR service menu" },
  { command: "services", description: "All platform service areas" },
  { command: "open", description: "Open a secure web workflow" },
  { command: "academy", description: "Academy course catalogue" },
  { command: "course", description: "Course objectives and study pathway" },
  { command: "ai", description: "Ask with explicit public-only AI consent" },
  { command: "language", description: "Supported AI answer languages" },
  { command: "status", description: "Service availability" },
  ...specialistIds.map((id) => ({
    command: id,
    description: specialistLabels[id] + " specialist",
  })),
];
const guide =
  "AZKAR | Global Halal Supply Chain Limited HK\n\nHalal certification preparation, assurance, compliance, regulatory intelligence and competency learning.\n\n/ask [specialist] question - public source retrieval\n/ai [en|ms|ar|zh] [specialist] question - consent to public-only AI processing\n/specialists - all specialist services\n/academy - course catalogue\n/course ID - study pathway\n/services - authenticated platform workflows\n/web - sign in to AZKAR\n/privacy - data handling\n/status - service mode\n\nUse private chats only. Never send personal records, confidential documents or credentials. AZKAR is a preparation and learning service, not a certification authority.";
const privacy =
  "Telegram processes messages sent to this bot. AZKAR does not persist message content or chat history in this worker. Only eligible public regulatory excerpts and original course overviews are returned. /ai explicitly permits the public question and eligible public excerpts to be processed by configured external AI providers; /ask does not send them to hosted AI. No tenant records, account credentials or private assessments are available through Telegram. Use the authenticated web platform for these workflows.";
export const serviceAreas = [
  ["dashboard", "Dashboard"],
  ["intelligence", "AI Intelligence"],
  ["academy", "Academy"],
  ["curriculum", "Competency Curriculum"],
  ["knowledge", "Knowledge Library"],
  ["regulatory", "Regulatory Desk"],
  ["clauses", "Clause Intelligence"],
  ["preparation", "Certification Preparation"],
  ["simulator", "Mock Audit Simulator"],
  ["controlled-documents", "Controlled Documents"],
  ["evidence-review", "Evidence Review"],
  ["team-compliance", "Team Compliance"],
  ["institutional-governance", "Institutional Governance"],
  ["public-references", "Public References"],
  ["command-centre", "Command Centre"],
  ["forecast", "Risk Forecast"],
  ["notifications", "Notifications"],
] as const;
export function webLink(route = "") {
  const raw = process.env.AZKAR_TELEGRAM_WEB_URL;
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash)
      return null;
    if (route && !serviceAreas.some(([id]) => id === route)) return null;
    return new URL("/" + route, url.origin).toString();
  } catch {
    return null;
  }
}
export function courseOverview(id: string) {
  const c = curricula.find((c) => c.id === id);
  if (!c) return "Unknown course. Use /academy to find a course ID.";
  return (
    c.title +
    "\n" +
    c.duration +
    "\nAudience: " +
    c.roles +
    "\n\nLearning objectives:\n" +
    c.objectives.map((x) => "- " + x).join("\n") +
    "\n\nUnits:\n" +
    c.units.map((x) => "- " + x).join("\n") +
    "\n\nFormal assessments and progress tracking require the authenticated Academy." +
    (webLink("academy") ? "\n" + webLink("academy") : "")
  );
}
const languages = {
  en: "English",
  ms: "Bahasa Melayu",
  ar: "Arabic",
  zh: "Simplified Chinese",
} as const;
type Language = keyof typeof languages;
type Message = {
  chat?: { id: number; type: string };
  from?: { id: number; is_bot?: boolean };
  text?: string;
};
type Update = { update_id: number; message?: Message };
type Query = { persona: Specialist; question: string; hosted?: boolean; language?: Language };
type Handler = (q: Query) => Promise<string>;

export function parseQuestion(input: string): Query {
  let text = input.trim();
  const command = /^\/(\w+)(?:@adzkar_bot)?(?:\s+|$)/i.exec(text);
  let persona: Specialist = "knowledge";
  let hosted = false;
  let language: Language | undefined;
  if (command) {
    const cmd = command[1].toLowerCase();
    hosted = cmd === "ai";
    if (specialistIds.includes(cmd as Specialist)) persona = cmd as Specialist;
    text = text.slice(command[0].length).trim();
  }
  let first = text.split(/\s+/, 1)[0]?.toLowerCase();
  if (Object.hasOwn(languages, first)) {
    language = first as Language;
    text = text.slice(first.length).trim();
    first = text.split(/\s+/, 1)[0]?.toLowerCase();
  }
  if (specialistIds.includes(first as Specialist)) {
    persona = first as Specialist;
    text = text.slice(first.length).trim();
  }
  return {
    persona,
    question: text,
    ...(hosted ? { hosted: true } : {}),
    ...(language ? { language } : {}),
  };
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
  if (cmd === "/start" || cmd === "/help" || cmd === "/menu") return guide;
  if (cmd === "/language")
    return "Supported AI answer languages: en (English), ms (Bahasa Melayu), ar (Arabic), zh (Simplified Chinese). Example: /ai ms has Apakah HAS? Source excerpts retain their original language; translation is not an official interpretation.";
  if (cmd === "/status")
    return (
      "AZKAR Telegram is online. Public regulatory retrieval is enabled. " +
      (process.env.AZKAR_TELEGRAM_HOSTED === "1"
        ? "Consent-based hosted AI is configured; individual provider availability varies."
        : "Hosted AI is not enabled in this worker.") +
      " Authenticated workflows remain in the web application."
    );
  if (cmd === "/services")
    return (
      "AZKAR platform services (sign-in required for private workflows):\n\n" +
      serviceAreas
        .map(([id, label]) => label + (webLink(id) ? "\n" + webLink(id) : " - web route /" + id))
        .join("\n\n")
    );
  if (cmd === "/open") {
    const route = text.split(/\s+/)[1]?.toLowerCase() ?? "";
    if (!serviceAreas.some(([id]) => id === route))
      return "Use /services for valid routes, then /open ROUTE.";
    const url = webLink(route);
    return url
      ? "Sign in to AZKAR:\n" + url
      : "The secure web URL is not configured. Open /" +
          route +
          " in your authenticated AZKAR web application.";
  }
  if (cmd === "/academy")
    return (
      "AZKAR Academy - internal learning pathways\n\n" +
      curricula.map((c) => c.id + " - " + c.title).join("\n") +
      "\n\nUse /course ID for the objectives and units. Formal assessment remains in the authenticated Academy."
    );
  if (cmd === "/course") return courseOverview(text.split(/\s+/)[1]?.toLowerCase() || "");
  if (specialistIds.includes(cmd.slice(1) as Specialist) && text.split(/\s+/).length === 1) {
    const id = cmd.slice(1) as Specialist;
    return (
      specialistLabels[id] +
      "\n\n" +
      taskContracts[id].deliverable +
      "\n" +
      taskContracts[id].checks.map((c) => "- " + c).join("\n") +
      "\n\nAsk: /ask " +
      id +
      " your public question"
    );
  }
  if (cmd === "/privacy") return privacy;
  if (cmd === "/specialists")
    return (
      "AZKAR specialists:\n" +
      specialistIds.map((id) => id + " — " + specialistLabels[id]).join("\n") +
      "\n\nExample: /ask has What is a Halal Assurance System?"
    );
  if (cmd === "/web") {
    const url = webLink();
    return url
      ? "Sign in to AZKAR for authenticated workflows:\n" + url
      : "The secure web URL is not configured for Telegram. Use your existing authenticated AZKAR web application. See /services.";
  }
  if (
    text.startsWith("/") &&
    cmd !== "/ask" &&
    cmd !== "/ai" &&
    !specialistIds.includes(cmd.slice(1) as Specialist)
  )
    return "Unknown command. Use /help.";
  const q = parseQuestion(text);
  if (q.question.length < 4 || q.question.length > 1200)
    return "Enter a public question between 4 and 1,200 characters.";
  if (!safeQuestion(q.question) || /\b\d{6,15}:[A-Za-z0-9_-]{25,80}\b/.test(q.question))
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
  if (q.hosted && process.env.AZKAR_TELEGRAM_HOSTED === "1") {
    try {
      const r = await runOperational({
        mode: "hybrid",
        persona: q.persona,
        question: q.question,
        language: languages[q.language ?? "en"],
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
  if (
    q.hosted &&
    used === "AZKAR public regulatory retrieval" &&
    process.env.AZKAR_TELEGRAM_LOCAL === "1"
  ) {
    try {
      const local = await selectGroundedExtracts(
        "Select public evidence only. " + taskContracts[q.persona].focus,
        q.question,
        evidence,
      );
      if (local.extracts.length) {
        guidance =
          "Local model selected the following verified source references: " +
          local.extracts.map((e) => "[" + e.reference + "]").join(", ") +
          ".";
        used = "Ollama / " + local.model;
      }
    } catch {
      /* deterministic source fallback */
    }
  }
  if (used === "AZKAR public regulatory retrieval")
    guidance +=
      "\n\nSpecialist review checklist (preparation guidance):\n" +
      taskContracts[q.persona].checks.map((c) => "- " + c).join("\n");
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
    await api("setMyName", { name: "AZKAR | Halal Intelligence" });
    const identity = await api("getMyName", {});
    if (identity.name !== "AZKAR | Halal Intelligence") throw Error("TELEGRAM_NAME_MISMATCH");
    await api("setMyCommands", { commands });
    const registered = await api("getMyCommands", {});
    if (
      !Array.isArray(registered) ||
      !commands.every((c) => registered.some((r: { command: string }) => r.command === c.command))
    )
      throw Error("TELEGRAM_COMMAND_REGISTRATION_FAILED");
    await api("setMyDescription", {
      description:
        "AZKAR public halal regulatory knowledge and specialist guidance. Ask about certification preparation, HAS, logistics, ingredients and audit. Public information only; no confidential documents.",
    });
    await api("setMyShortDescription", {
      short_description: "AZKAR halal regulatory knowledge and specialist guidance.",
    });
    // Reuse the existing official brand asset. Do not upload on every restart.
    try {
      const logo = await readFile(path.join(process.cwd(), "public", "brand", "azkar-icon.png"));
      const digest = createHash("sha256").update(logo).digest("hex");
      const stamp = path.join(stateDir, "brand.sha256");
      if ((await readFile(stamp, "utf8").catch(() => "")).trim() !== digest) {
        const sharp = (await import("sharp")).default;
        const jpg = await sharp(logo)
          .resize(640, 640, { fit: "contain", background: "#ffffff" })
          .flatten({ background: "#ffffff" })
          .jpeg({ quality: 94 })
          .toBuffer();
        const form = new FormData();
        form.append("photo", JSON.stringify({ type: "static", photo: "attach://asset" }));
        form.append("asset", new Blob([new Uint8Array(jpg)], { type: "image/jpeg" }), "azkar.jpg");
        const response = await fetch(
          "https://api.telegram.org/bot" + token + "/setMyProfilePhoto",
          { method: "POST", body: form, redirect: "error", signal: AbortSignal.timeout(20000) },
        );
        const result = await response.json();
        if (!response.ok || result.ok !== true || result.result !== true)
          throw Error("TELEGRAM_BRAND_REJECTED");
        await writeFile(stamp, digest, { mode: 0o600 });
      }
      console.log("PASS Telegram AZKAR profile photo");
    } catch {
      console.log("Telegram profile photo not updated; core service unaffected");
    }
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
    let pollVerified = false;
    while (!stopping) {
      try {
        const updates: Update[] = await api(
          "getUpdates",
          { offset, timeout: 25, limit: 10, allowed_updates: ["message"] },
          35000,
        );
        failures = 0;
        if (!pollVerified) {
          console.log("PASS Telegram long-poll transport");
          pollVerified = true;
        }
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
              ...(/^\/(?:start|help|menu)(?:@adzkar_bot)?(?:\s|$)/i.test(m.text ?? "")
                ? {
                    reply_markup: {
                      keyboard: [
                        [{ text: "/services" }, { text: "/specialists" }],
                        [{ text: "/academy" }, { text: "/privacy" }],
                        [{ text: "/status" }, { text: "/web" }],
                      ],
                      resize_keyboard: true,
                      is_persistent: true,
                    },
                  }
                : {}),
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
