import { jsonRequest, chatResult, type Requester } from "./http";
import { modelById, type Model } from "../registry/model-registry";
export async function openrouterChat(
  m: Model,
  key: string,
  system: string,
  user: string,
  request: Requester = fetch,
  operational = false,
) {
  if (
    m.provider !== "openrouter" ||
    !m.id.endsWith(":free") ||
    modelById(m.id)?.provider !== "openrouter"
  )
    throw Error("AI_OPENROUTER_NOT_FREE");
  // Refuse unknown, unavailable or nonzero-priced catalogue entries before inference.
  const catalog = await request(
    "https://openrouter.ai/api/v1/models" + (operational ? "?zdr=true" : ""),
    {
      method: "GET",
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    },
  );
  if (!catalog.ok) throw Error("AI_OPENROUTER_CATALOG");
  const data = await catalog.json();
  const entry = Array.isArray(data?.data)
    ? data.data.find((x: { id: string }) => x.id === m.id)
    : null;
  if (!entry && operational) throw Error("AI_OPENROUTER_NO_ZDR_ENDPOINT");
  const p = entry?.pricing;
  const zero = (x: unknown) =>
    (typeof x === "number" || (typeof x === "string" && x.trim() !== "")) && Number(x) === 0;
  if (!p || !zero(p.prompt) || !zero(p.completion) || Object.values(p).some((x) => !zero(x)))
    throw Error("AI_OPENROUTER_PRICE");
  const d = await jsonRequest(
    "https://openrouter.ai/api/v1/chat/completions",
    key,
    {
      model: m.id,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      max_tokens: m.maxOutputTokens,
      temperature: 0.1,
      stream: false,
      provider: {
        allow_fallbacks: false,
        require_parameters: true,
        data_collection: "deny",
        zdr: true,
        max_price: { prompt: 0, completion: 0, request: 0, image: 0, audio: 0 },
      },
    },
    m.timeoutMs,
    request,
  );
  if (d?.usage?.cost !== undefined && !zero(d.usage.cost))
    throw Error("AI_OPENROUTER_NONZERO_COST");
  if (d?.model !== m.id) throw Error("AI_OPENROUTER_MODEL_MISMATCH");
  return chatResult(d);
}
