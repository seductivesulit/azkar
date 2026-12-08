import type { Model } from "../registry/model-registry";
export type Reservation = { bucket: string; window: number; amount: number; limit: number };
export type Reserve = (items: Reservation[]) => Promise<boolean>;
export type Usage = { promptTokens: number; completionTokens: number } | null;
export type Audit = (item: {
  provider: string;
  model: string;
  fixture: string;
  status: string;
  elapsedMs: number;
  usage: Usage;
}) => Promise<void>;
export function budgetFor(m: Model, system: string, user: string, now = Date.now()): Reservation[] {
  // Deliberately conservative byte-based upper estimate plus framing margin; not a provider tokenizer.
  const input = new TextEncoder().encode(system + user).length + 256,
    total = input + m.maxOutputTokens;
  if (input > m.maxInputBytes) throw Error("AI_INPUT_BUDGET");
  const minute = Math.floor(now / 60000),
    day = Math.floor(now / 86400000);
  const r = (bucket: string, window: number, amount: number, limit: number) => ({
    bucket,
    window,
    amount,
    limit,
  });
  if (m.provider === "groq")
    return [
      r("groq:minute:tokens", minute, total, 6400),
      r("groq:day:tokens", day, total, 160000),
      r("groq:minute:requests", minute, 1, 24),
      r("groq:day:requests", day, 1, 800),
    ];
  if (m.provider === "openrouter")
    return [
      r("openrouter:minute:requests", minute, 1, 16),
      r("openrouter:day:requests", day, 1, 40),
    ];
  if (m.provider === "nvidia")
    return [r("nvidia:minute:requests", minute, 1, 1), r("nvidia:day:requests", day, 1, 10)];
  if (m.provider === "cloudflare" && m.neuronRates) {
    const cost = Math.max(
      1,
      Math.ceil((input * m.neuronRates[0] + m.maxOutputTokens * m.neuronRates[1]) / 1e6),
    );
    const cap = m.capability === "embedding" ? 3500 : m.capability === "rerank" ? 2500 : 2000;
    return [r("cf:day:all", day, cost, 8000), r("cf:day:" + m.capability, day, cost, cap)];
  }
  throw Error("AI_QUOTA_UNSUPPORTED");
}
