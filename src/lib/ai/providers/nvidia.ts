import { jsonRequest, chatResult, vectors, rankings, type Requester } from "./http";
import type { Model } from "../registry/model-registry";
import type { Fixture } from "../governance/evaluation-fixtures";
// Adapter entrypoints are used only by the server-owned synthetic evaluation orchestrator.
export async function nvidiaChat(
  m: Model,
  key: string,
  system: string,
  user: string,
  request?: Requester,
) {
  return chatResult(
    await jsonRequest(
      "https://integrate.api.nvidia.com/v1/chat/completions",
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
        ...(m.id === "nvidia/nemotron-3.5-lightning-30b-a3b"
          ? { chat_template_kwargs: { enable_thinking: false } }
          : {}),
      },
      m.timeoutMs,
      request,
    ),
  );
}
export async function nvidiaEmbed(m: Model, key: string, f: Fixture, request?: Requester) {
  const d = await jsonRequest(
    "https://integrate.api.nvidia.com/v1/embeddings",
    key,
    {
      model: m.id,
      input: [...f.evidence],
      input_type: "passage",
      encoding_format: "float",
      truncate: "NONE",
    },
    m.timeoutMs,
    request,
  );
  if (!Array.isArray(d?.data) || d.data.some((v: { index: number }, i: number) => v.index !== i))
    throw Error("AI_VECTOR_RESPONSE_INVALID");
  return vectors(
    d.data.map((v: { embedding: unknown }) => v.embedding),
    f.evidence.length,
    m.dimensions,
  );
}
export async function nvidiaRerank(m: Model, key: string, f: Fixture, request?: Requester) {
  const d = await jsonRequest(
    "https://ai.api.nvidia.com/v1/retrieval/nvidia/nemotron-3.5-rerank-8b/reranking",
    key,
    {
      model: m.id,
      query: { text: f.question },
      passages: f.evidence.map((text) => ({ text })),
      truncate: "NONE",
    },
    m.timeoutMs,
    request,
  );
  return rankings(d?.rankings, f.evidence.length);
}
// Local NIM contract only. No hosted URL inferred from localhost documentation; disabled in registry.
export function buildParseMultipart(page: Blob) {
  if (!["image/png", "image/jpeg"].includes(page.type) || page.size < 1 || page.size > 5_000_000)
    throw Error("AI_PARSE_PAGE_INVALID");
  const f = new FormData();
  f.set("document", page, page.type === "image/png" ? "page.png" : "page.jpg");
  return f;
}
