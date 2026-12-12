import { fixtureById } from "../governance/evaluation-fixtures";
import { eligibleModels, rejectSensitiveText, type Env } from "../governance/policy";
import { budgetFor, type Reserve, type Audit } from "./quota";
import { nvidiaChat, nvidiaEmbed, nvidiaRerank } from "../providers/nvidia";
import { cloudflareChat, cloudflareEmbed, cloudflareRerank } from "../providers/cloudflare";
import { evaluationPrompt } from "../governance/specialist-prompts";
import { openrouterChat } from "../providers/openrouter";
import { groqChat } from "../providers/groq";
import { validateAnswer } from "../../domain/azkar-ai-answer";
import { providerTaskPrompt } from "../governance/task-contracts";
import type { Requester } from "../providers/http";
const health = new Map<string, number>();
export async function evaluateFixture(args: {
  fixtureId: string;
  authorized: boolean;
  externalConsent: boolean;
  env: Env;
  reserve: Reserve;
  audit: Audit;
  request?: Requester;
  now?: () => number;
  provider?: string;
}) {
  const f = fixtureById(args.fixtureId);
  if (!f || !args.authorized || !args.externalConsent) return null;
  const baseSystem = evaluationPrompt(f.task);
  const user = JSON.stringify({
    question: f.question,
    evidence: f.evidence.map((text, i) => ({ number: i + 1, text })),
  });
  rejectSensitiveText(baseSystem + user);
  const now = args.now ?? Date.now,
    deadline = now() + 85000;
  let attempts = 0;
  const eligible = eligibleModels(
    {
      authorized: args.authorized,
      classification: "synthetic",
      rightsApproved: true,
      fixtureApproved: true,
      externalConsent: args.externalConsent,
      task: f.task,
    },
    args.env,
  ).filter((m) => !args.provider || m.provider === args.provider);
  for (const m of eligible) {
    if (m.provider === "ollama" || attempts >= 3 || now() + m.timeoutMs > deadline) break; // caller owns private local fallback; never route back to cloud.
    if ((health.get(m.provider + ":" + m.id) ?? 0) > now()) continue;
    const system = baseSystem + " " + providerTaskPrompt(m.provider, f.task);
    if (!(await args.reserve(budgetFor(m, system, user, now())))) continue;
    attempts++;
    const start = now();
    let usage = null;
    try {
      const e = args.env,
        key =
          m.provider === "nvidia"
            ? e.NVIDIA_API_KEY!
            : m.provider === "groq"
              ? e.GROQ_API_KEY!
              : m.provider === "openrouter"
                ? e.OPENROUTER_API_KEY!
                : e.CLOUDFLARE_AI_TOKEN!;
      if (m.capability === "embedding" || m.capability === "rerank") {
        const result =
          m.capability === "embedding"
            ? m.provider === "nvidia"
              ? await nvidiaEmbed(m, key, f, args.request)
              : await cloudflareEmbed(m, e.CLOUDFLARE_ACCOUNT_ID!, key, f, args.request)
            : m.provider === "nvidia"
              ? await nvidiaRerank(m, key, f, args.request)
              : await cloudflareRerank(m, e.CLOUDFLARE_ACCOUNT_ID!, key, f, args.request);
        await args.audit({
          provider: m.provider,
          model: m.id,
          fixture: f.id,
          status: "evaluation-success",
          elapsedMs: now() - start,
          usage: null,
        });
        return {
          kind: m.capability,
          provider: m.provider,
          model: m.id,
          namespace: m.namespace ?? null,
          result,
          fixture: f,
        };
      }
      const res =
        m.provider === "nvidia"
          ? await nvidiaChat(m, key, system, user, args.request)
          : m.provider === "groq"
            ? await groqChat(m, key, system, user, args.request)
            : m.provider === "openrouter"
              ? await openrouterChat(m, key, system, user, args.request)
              : await cloudflareChat(m, e.CLOUDFLARE_ACCOUNT_ID!, key, system, user, args.request);
      usage = res.usage;
      const x = JSON.parse(res.content);
      const structured = validateAnswer(
        {
          title: x.title,
          summary: x.guidance,
          sections: [
            {
              heading: "Synthetic source evidence",
              paragraphs: [],
              bullets: [],
              references: x.references,
            },
          ],
          table: { heading: "", columns: [], rows: [] },
          actions: [],
          uncertainties: [
            "Internal synthetic evaluation output; not approved training material or a regulatory determination.",
          ],
          followUp: [],
        },
        f.evidence.length,
      );
      await args.audit({
        provider: m.provider,
        model: m.id,
        fixture: f.id,
        status: "evaluation-success",
        elapsedMs: now() - start,
        usage,
      });
      return {
        kind: "chat" as const,
        provider: m.provider,
        model: m.id,
        structured,
        usage,
        fixture: f,
      };
    } catch (e) {
      const code =
        e instanceof Error && /^AI_[A-Z0-9_]+$/.test(e.message)
          ? e.message
          : "AI_EVALUATION_FAILED";
      health.set(m.provider + ":" + m.id, now() + 60000);
      await args.audit({
        provider: m.provider,
        model: m.id,
        fixture: f.id,
        status: code,
        elapsedMs: now() - start,
        usage,
      });
    }
  }
  return null;
}
