import "server-only";
import {
  specialistIds,
  specialistLabels,
  type Specialist,
} from "@/lib/domain/azkar-specialist-prompts";
import { resolveAiProcessingMode } from "@/lib/domain/azkar-ai-processing";
import { retrieveDetailed } from "./azkar-knowledge";
import { sourceReviewMap } from "./azkar-regulatory";
import { answerMarkdown, type AiAnswer } from "@/lib/domain/azkar-ai-answer";
import { selectGroundedExtracts } from "@/lib/ai/orchestration/local-grounded";
import { research } from "@/lib/ai/orchestration/research";
import { reserveQuota, auditEvaluation } from "@/lib/ai/orchestration/db-ledger";
import { runOperational } from "@/lib/ai/orchestration/operational";
import { taskPrompt, taskContracts, taskContractVersion } from "@/lib/ai/governance/task-contracts";
export const personas = specialistIds;
export type Persona = Specialist;
const languageNames = {
  en: "English",
  ms: "Bahasa Melayu",
  ar: "Arabic",
  zh: "Simplified Chinese",
} as const;
export async function askAzkar(
  persona: Persona,
  question: string,
  language: keyof typeof languageNames,
  difficulty: string,
  context = "",
  org = "",
  allowHosted = true,
) {
  const provider = resolveAiProcessingMode(process.env);
  const retrieval = await retrieveDetailed(
    (context + " " + question).slice(-5000),
    6,
    org ? await sourceReviewMap(org) : {},
    (p) =>
      ["official-copy", "training", "training-reference"].includes(p.kind) &&
      !p.source.startsWith("web-reference-") &&
      !p.source.startsWith("local-"),
    true,
  );
  const references = retrieval.passages.map((s, i) => ({
    number: i + 1,
    ...s,
    text: s.text.slice(0, 700),
  }));
  const ms = language === "ms";
  const audit = await research(question, persona, references.length, reserveQuota);
  const guidance = ms
    ? "Petikan berikut ialah bukti sumber, bukan penentuan pensijilan. Sahkan edisi, pindaan, skop dan kesesuaian dengan pihak berkuasa."
    : "These are source excerpts, not a certification determination. Verify edition, amendments, scope and applicability against the competent authority.";
  const limitations = [
    ms
      ? "Sahkan edisi, pindaan dan skop. Petikan tidak membuktikan kesesuaian undang-undang."
      : "Exact-extract verification proves the quoted text exists in the retrieved snapshot; it does not prove legal applicability, currency or semantic entailment.",
    ...(audit.notice ? [audit.notice] : []),
  ];
  let selected = references.map((s) => ({ reference: s.number, quote: s.text })),
    model: string | null = null,
    usage: { promptTokens: number; completionTokens: number } | null = null,
    mode = retrieval.mode + " / deterministic excerpts";
  let providerUsed: string | null = null,
    hostedGuidance: string | null = null;
  let routing: { attempts: { provider: string; model: string; status: string }[]; reason: string } =
    { attempts: [], reason: "local-mode" };
  if (allowHosted && provider !== "retrieval" && provider !== "ollama") {
    try {
      const result = await runOperational({
        mode: provider,
        persona,
        question,
        language: languageNames[language],
        level: difficulty,
        references,
        env: process.env,
        reserve: reserveQuota,
        audit: auditEvaluation,
      });
      routing = { attempts: result.attempts, reason: result.reason };
      if (result.answer && "provider" in result && result.provider && result.model) {
        providerUsed = result.provider;
        model = result.model;
        usage = result.usage ?? null;
        hostedGuidance = result.answer.guidance;
        mode = retrieval.mode + " / hosted specialist synthesis";
        if (result.answer.extracts.length) selected = result.answer.extracts;
      }
    } catch {
      routing = { attempts: [], reason: "hosted-orchestration-error" };
    }
  }
  if (!model && references.length && provider !== "retrieval" && !process.env.VERCEL) {
    try {
      const compact = references
        .slice(0, 3)
        .map((s) => ({ number: s.number, text: s.text.slice(0, 600) }));
      const r = await selectGroundedExtracts(
        taskPrompt(persona, languageNames[language], difficulty),
        question,
        compact,
      );
      selected = r.extracts;
      providerUsed = "ollama";
      model = r.model;
      routing.attempts.push({ provider: "ollama", model: r.model, status: "completed" });
      routing.reason = "local-fallback-completed";
      usage = r.usage;
      mode = retrieval.mode + " / local AI-selected exact extracts";
    } catch (error) {
      const status =
        error instanceof Error && /^AI_[A-Z0-9_]+$/.test(error.message)
          ? error.message
          : "AI_LOCAL_FAILED";
      routing.attempts.push({ provider: "ollama", model: "local-allowlist", status });
      routing.reason = "retrieval-fallback";
    }
  }
  if (!model && routing.reason !== "local-mode" && routing.reason !== "retrieval-fallback")
    routing.reason = "retrieval-fallback";
  const structured: AiAnswer = {
    title:
      provider === "retrieval"
        ? references.length
          ? ms
            ? "Petikan sumber tempatan"
            : "Local source excerpts"
          : ms
            ? "Sumber tidak ditemui"
            : "No matching source"
        : specialistLabels[persona] + " - " + (ms ? "Bukti sumber" : "Source evidence"),
    summary: hostedGuidance
      ? hostedGuidance +
        "\n\n" +
        (ms
          ? "Analisis AI — semak dengan bukti di bawah."
          : "AI interpretation — verify against the cited evidence below; not an independently established regulatory determination.")
      : references.length
        ? guidance
        : ms
          ? "Sumber yang sepadan tidak ditemui."
          : "No matching authorized source was found.",
    sections: selected.map((x) => {
      const s = references.find((s) => s.number === x.reference)!;
      return {
        heading: s.title.slice(0, 240),
        paragraphs: [s.locator + " · " + s.reviewStatus, x.quote],
        bullets: [],
        references: [s.number],
      };
    }),
    table: { heading: "", columns: [], rows: [] },
    actions: [],
    uncertainties: limitations,
    followUp: provider === "retrieval" ? [] : [...taskContracts[persona].checks],
  };
  return {
    answer: answerMarkdown(structured),
    structured,
    retrievalMode: mode,
    sources: references,
    model,
    usage,
    research: audit,
    taskContractVersion,
    provider: providerUsed,
    routing,
  };
}
