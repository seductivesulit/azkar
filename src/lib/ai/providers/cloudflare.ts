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
) {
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
