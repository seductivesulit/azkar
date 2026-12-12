import { jsonRequest, chatResult, vectors, rankings, type Requester } from "./http";
import type { Model } from "../registry/model-registry";
import type { Fixture } from "../governance/evaluation-fixtures";
function endpoint(account: string, suffix: string) {
  if (!/^[a-f0-9]{32}$/i.test(account)) throw Error("AI_ACCOUNT_INVALID");
  return "https://api.cloudflare.com/client/v4/accounts/" + account + "/ai/" + suffix;
}
export async function cloudflareChat(
  m: Model,
  account: string,
  key: string,
  system: string,
  user: string,
  request?: Requester,
  structured = false,
) {
  if (structured) {
    const d = await jsonRequest(
      endpoint(account, "run/" + m.id),
      key,
      {
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        max_tokens: m.maxOutputTokens,
        temperature: 0.1,
        stream: false,
        response_format: { type: "json_object" },
      },
      m.timeoutMs,
      request,
    );
    if (d?.success !== true || !d.result || d.result.tool_calls?.length)
      throw Error("AI_PROVIDER_RESPONSE_INVALID");
    const result = d.result;
    const content =
      typeof result.response === "string"
        ? result.response
        : result.response && typeof result.response === "object" && !Array.isArray(result.response)
          ? JSON.stringify(result.response)
          : null;
    if (
      !content ||
      !content.trim() ||
      content.length > 12000 ||
      (result.finish_reason !== undefined && result.finish_reason !== "stop")
    )
      throw Error("AI_PROVIDER_INCOMPLETE");
    return chatResult({
      choices: [{ finish_reason: "stop", message: { content } }],
      usage: result.usage,
    });
  }
  return chatResult(
    await jsonRequest(
      endpoint(account, "v1/chat/completions"),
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
      },
      m.timeoutMs,
      request,
    ),
  );
}
export async function cloudflareEmbed(
  m: Model,
  account: string,
  key: string,
  f: Fixture,
  request?: Requester,
) {
  const d = await jsonRequest(
    endpoint(account, "run/" + m.id),
    key,
    { text: [...f.evidence] },
    m.timeoutMs,
    request,
  );
  if (d?.success !== true) throw Error("AI_PROVIDER_RESPONSE_INVALID");
  return vectors(d.result?.data, f.evidence.length, m.dimensions);
}
export async function cloudflareRerank(
  m: Model,
  account: string,
  key: string,
  f: Fixture,
  request?: Requester,
) {
  const d = await jsonRequest(
    endpoint(account, "run/" + m.id),
    key,
    { query: f.question, contexts: f.evidence.map((text) => ({ text })), top_k: f.evidence.length },
    m.timeoutMs,
    request,
  );
  if (d?.success !== true) throw Error("AI_PROVIDER_RESPONSE_INVALID");
  return rankings(d.result?.response ?? d.result, f.evidence.length);
}
