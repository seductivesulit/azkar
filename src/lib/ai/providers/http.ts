export type Requester = typeof fetch;
export async function jsonRequest(
  url: string,
  key: string,
  body: unknown,
  timeoutMs: number,
  request: Requester = fetch,
) {
  if (!key) throw Error("AI_PROVIDER_UNCONFIGURED");
  const response = await request(url, {
    method: "POST",
    headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) throw Error("AI_PROVIDER_" + response.status);
  if (!response.body) throw Error("AI_PROVIDER_EMPTY");
  const reader = response.body.getReader(),
    decoder = new TextDecoder();
  let count = 0,
    raw = "";
  try {
    while (true) {
      const item = await reader.read();
      if (item.done) break;
      count += item.value.byteLength;
      if (count > 2_000_000) {
        await reader.cancel();
        throw Error("AI_PROVIDER_RESPONSE_LIMIT");
      }
      raw += decoder.decode(item.value, { stream: true });
    }
    raw += decoder.decode();
    return JSON.parse(raw);
  } finally {
    reader.releaseLock();
  }
}
export function chatResult(data: unknown) {
  const d = data as {
    choices?: { message?: { content?: string }; finish_reason?: string }[];
    usage?: { prompt_tokens?: number; completion_tokens?: number };
  };
  const c = d?.choices?.[0];
  if (
    !c ||
    c.finish_reason !== "stop" ||
    typeof c.message?.content !== "string" ||
    !c.message.content.trim() ||
    c.message.content.length > 12000
  )
    throw Error("AI_PROVIDER_INCOMPLETE");
  const p = d.usage?.prompt_tokens,
    o = d.usage?.completion_tokens;
  return {
    content: c.message.content,
    usage:
      Number.isSafeInteger(p) && Number.isSafeInteger(o) && p! >= 0 && o! >= 0
        ? { promptTokens: p!, completionTokens: o! }
        : null,
  };
}
export function vectors(data: unknown, expected: number, dimensions?: number) {
  if (
    !Array.isArray(data) ||
    data.length !== expected ||
    !data.every(
      (v) => Array.isArray(v) && v.length > 0 && v.length <= 4096 && v.every(Number.isFinite),
    )
  )
    throw Error("AI_VECTOR_RESPONSE_INVALID");
  if (!data.every((v) => v.length === (dimensions ?? data[0].length)))
    throw Error("AI_VECTOR_DIMENSIONS");
  return data as number[][];
}
export function rankings(data: unknown, count: number) {
  if (!Array.isArray(data) || data.length !== count) throw Error("AI_RERANK_RESPONSE_INVALID");
  const seen = new Set<number>();
  return data.map((v: { index: number; score?: number; logit?: number }) => {
    const score = v.score ?? v.logit;
    if (
      !Number.isInteger(v.index) ||
      v.index < 0 ||
      v.index >= count ||
      seen.has(v.index) ||
      typeof score !== "number" ||
      !Number.isFinite(score)
    )
      throw Error("AI_RERANK_RESPONSE_INVALID");
    seen.add(v.index);
    return { index: v.index, score };
  });
}
