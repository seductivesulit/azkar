import { modelById, type Model, type Provider } from "../registry/model-registry";
import { rejectSensitiveText, type Env } from "./policy";
import { type Specialist } from "../../domain/azkar-specialist-prompts";
import type { AiProcessingMode } from "../../domain/azkar-ai-processing";
export type OperationalSource = {
  number: number;
  source: string;
  kind: string;
  url: string;
  title: string;
  locator: string;
  text: string;
};
const publicOfficialIds = new Set([
  "mhms",
  "sertu",
  "mpphm-2020",
  "fhcb-gazette-2026",
  "fhcb-procedures",
]);
const regulatoryHosts = new Set([
  "www.halal.gov.my",
  "halal.gov.my",
  "www.islam.gov.my",
  "islam.gov.my",
]);
const modelIds: Record<Exclude<Provider, "ollama">, readonly string[]> = {
  groq: ["openai/gpt-oss-20b"],
  nvidia: ["nvidia/nemotron-3.5-lightning-30b-a3b"],
  cloudflare: ["@cf/meta/llama-3.3-70b-instruct-fp8-fast"],
  openrouter: [
    "google/gemma-4-26b-a4b-it:free",
    "nvidia/nemotron-3.5-lightning:free",
    "nvidia/nemotron-3.5-super-vl:free",
    "nvidia/nemotron-3-ultra-550b-a55b:free",
  ],
};
const hosted = ["groq", "nvidia", "cloudflare", "openrouter"] as const;
export type HostedProvider = (typeof hosted)[number];
export function operationalProviders(env: Env): HostedProvider[] {
  return hosted.filter(
    (p) =>
      env["AZKAR_" + p.toUpperCase() + "_FREE_ACCOUNT_VERIFIED"] === "1" &&
      (p === "groq"
        ? !!env.GROQ_API_KEY && env.AZKAR_ENABLE_GROQ === "1"
        : p === "nvidia"
          ? !!env.NVIDIA_API_KEY
          : p === "cloudflare"
            ? !!env.CLOUDFLARE_AI_TOKEN && /^[a-f0-9]{32}$/i.test(env.CLOUDFLARE_ACCOUNT_ID || "")
            : !!env.OPENROUTER_API_KEY),
  );
}
export function providerOrder(
  _persona: Specialist,
  _level: string,
  _language: string,
): readonly HostedProvider[] {
  // Global order is intentional for every specialist, difficulty and language.
  void _persona;
  void _level;
  void _language;
  return ["nvidia", "groq", "cloudflare", "openrouter"];
}
export function operationalCandidates(
  mode: AiProcessingMode,
  persona: Specialist,
  level: string,
  language: string,
  env: Env,
): Model[] {
  if (mode === "retrieval" || mode === "ollama") return [];
  const configured = operationalProviders(env);
  const order =
    mode === "hybrid" ? providerOrder(persona, level, language) : hosted.filter((p) => p === mode);
  const groups = order
    .filter((p) => configured.includes(p))
    .map((p) =>
      modelIds[p].flatMap((id) => {
        const m = modelById(id);
        return m &&
          m.provider === p &&
          m.capability === "chat" &&
          m.status !== "disabled" &&
          !m.requiresPaidBilling
          ? [{ ...m, maxOutputTokens: 768, timeoutMs: Math.min(m.timeoutMs, 20000) }]
          : [];
      }),
    );
  return Array.from({ length: Math.max(0, ...groups.map((g) => g.length)) }, (_, i) =>
    groups.flatMap((g) => (g[i] ? [g[i]] : [])),
  ).flat();
}
// Only short excerpts from the identified public official copies are sent. Training, licensed standards, tenant evidence and chat history stay local.
export function publicEvidence(references: readonly OperationalSource[]) {
  return references
    .filter((s) => {
      if (s.kind !== "official-copy" || !publicOfficialIds.has(s.source)) return false;
      try {
        const u = new URL(s.url);
        return (
          u.protocol === "https:" &&
          !u.username &&
          !u.password &&
          !u.port &&
          regulatoryHosts.has(u.hostname)
        );
      } catch {
        return false;
      }
    })
    .slice(0, 2)
    .flatMap((s) => {
      const text = s.text.slice(0, 480);
      try {
        rejectSensitiveText(text);
        return text.length >= 20 ? [{ number: s.number, text }] : [];
      } catch {
        return [];
      }
    });
}
export function safeQuestion(q: string) {
  try {
    rejectSensitiveText(q);
    if (
      /\bcfut_[A-Za-z0-9_-]{8,}|\b(?:private key|confidential attachment|customer list|employee record)\b/i.test(
        q,
      )
    )
      return false;
    return true;
  } catch {
    return false;
  }
}
