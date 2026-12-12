import {
  chains,
  capabilityFor,
  modelById,
  type Classification,
  type Workload,
  type Model,
} from "../registry/model-registry";
export type Env = Readonly<Record<string, string | undefined>>;
export type Policy = {
  authorized: boolean;
  classification: Classification;
  rightsApproved: boolean;
  externalConsent: boolean;
  fixtureApproved: boolean;
  task: Workload;
};
export function eligibleModels(p: Policy, env: Env): Model[] {
  if (!p.authorized) return [];
  return chains[p.task].flatMap((id) => {
    const m = modelById(id);
    if (
      !m ||
      m.capability !== capabilityFor(p.task) ||
      m.status === "disabled" ||
      m.requiresPaidBilling ||
      !m.permittedData.includes(p.classification)
    )
      return [];
    if (m.provider === "ollama") return !env.VERCEL ? [m] : [];
    // No caller-supplied claim of public status, no arbitrary free text or conversation egress.
    if (
      !p.rightsApproved ||
      !p.externalConsent ||
      !p.fixtureApproved ||
      p.classification !== "synthetic" ||
      env.AZKAR_AI_ENVIRONMENT !== "uat" ||
      env.AZKAR_AI_EVALUATION_ENABLED !== "1"
    )
      return [];
    const prefix = m.provider.toUpperCase();
    if (env["AZKAR_" + prefix + "_FREE_ACCOUNT_VERIFIED"] !== "1") return [];
    if (m.provider === "groq" && (!env.GROQ_API_KEY || env.AZKAR_ENABLE_GROQ !== "1")) return [];
    if (m.provider === "openrouter" && (!env.OPENROUTER_API_KEY || !m.id.endsWith(":free")))
      return [];
    if (m.provider === "nvidia" && !env.NVIDIA_API_KEY) return [];
    if (
      m.provider === "cloudflare" &&
      (!env.CLOUDFLARE_AI_TOKEN || !/^[a-f0-9]{32}$/i.test(env.CLOUDFLARE_ACCOUNT_ID || ""))
    )
      return [];
    return [m];
  });
}
export function rejectSensitiveText(text: string) {
  const normalized = text.normalize("NFKC");
  if (
    /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.[a-z]{2,}|\b\d{6}[- ]?\d{2}[- ]?\d{4}\b|\b(?:Bearer\s+|nvapi-|gsk_|sk-)[A-Za-z0-9_-]{8,}|(?:\+?60[-\s]?)?0?1\d[-\s]?\d{7,8}|\b(?:password|api[_ -]?key|secret)\s*[:=]/iu.test(
      normalized,
    )
  )
    throw Error("AI_EGRESS_SENSITIVE");
}
export type VectorIdentity = {
  namespace: string;
  provider: string;
  model: string;
  revision: string;
  dimensions: number;
  corpusDigest: string;
  normalization: string;
  metric: "cosine";
};
export function assertVectorCompatibility(a: VectorIdentity, b: VectorIdentity) {
  for (const key of [
    "namespace",
    "provider",
    "model",
    "revision",
    "dimensions",
    "corpusDigest",
    "normalization",
    "metric",
  ] as const)
    if (a[key] !== b[key]) throw Error("AI_VECTOR_INDEX_MISMATCH");
  if (
    !a.namespace ||
    !a.revision ||
    !Number.isInteger(a.dimensions) ||
    a.dimensions <= 0 ||
    !/^[a-f0-9]{64}$/.test(a.corpusDigest)
  )
    throw Error("AI_VECTOR_INDEX_INVALID");
}
