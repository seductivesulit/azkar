export type AiProcessingMode =
  | "retrieval"
  | "ollama"
  | "groq"
  | "nvidia"
  | "cloudflare"
  | "openrouter"
  | "hybrid";
type Environment = Readonly<Record<string, string | undefined>>;
export function isHostedAi(mode: AiProcessingMode) {
  return ["groq", "nvidia", "cloudflare", "openrouter"].includes(mode);
}
export function resolveAiProcessingMode(env: Environment): AiProcessingMode {
  if (env.AZKAR_AI_PROVIDER === "hybrid" && !env.VERCEL) return "hybrid";
  if (env.AZKAR_AI_PROVIDER === "ollama" && !env.VERCEL) return "ollama";
  if (
    env.AZKAR_AI_PROVIDER === "groq" &&
    env.AZKAR_ENABLE_GROQ === "1" &&
    Boolean(env.GROQ_API_KEY)
  )
    return "groq";
  if (
    env.AZKAR_AI_PROVIDER === "nvidia" &&
    env.AZKAR_ENABLE_NVIDIA === "1" &&
    env.NVIDIA_API_KEY &&
    !env.VERCEL
  )
    return "nvidia";
  if (
    env.AZKAR_AI_PROVIDER === "cloudflare" &&
    env.AZKAR_ENABLE_CLOUDFLARE === "1" &&
    env.CLOUDFLARE_API_TOKEN &&
    env.CLOUDFLARE_ACCOUNT_ID &&
    !env.VERCEL
  )
    return "cloudflare";
  if (
    env.AZKAR_AI_PROVIDER === "openrouter" &&
    env.AZKAR_ENABLE_OPENROUTER === "1" &&
    env.OPENROUTER_API_KEY &&
    !env.VERCEL
  )
    return "openrouter";
  return "retrieval";
}
export function processingConfirmed(
  mode: AiProcessingMode,
  body: { confirmProcessing?: unknown; confirmExternal?: unknown },
): boolean {
  return isHostedAi(mode)
    ? body.confirmExternal === true
    : body.confirmProcessing === true || body.confirmExternal === true;
}
