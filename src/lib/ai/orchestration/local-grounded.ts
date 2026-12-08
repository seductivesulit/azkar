import { extractSchema, verifyExtracts, type ClaimEvidence } from "../governance/grounded-claims";
let busy = false;
export function selectLocalModel(names: string[]): string | null {
  return ["qwen3:4b", "llama3.2:3b", "qwen3:8b"].find((model) => names.includes(model)) ?? null;
}
export async function selectGroundedExtracts(
  prompt: string,
  question: string,
  evidence: ClaimEvidence[],
  request: typeof fetch = fetch,
) {
  if (busy) throw Error("AI_LOCAL_BUSY");
  busy = true;
  try {
    const tags = await request("http://127.0.0.1:11434/api/tags", {
      method: "GET",
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    if (!tags.ok) throw Error("AI_LOCAL_CATALOG");
    const catalog = await tags.json();
    const model = selectLocalModel(
      Array.isArray(catalog?.models)
        ? catalog.models.map((m: { name?: string }) => m.name ?? "")
        : [],
    );
    if (!model) throw Error("AI_LOCAL_MODEL_UNAVAILABLE");
    const r = await request("http://127.0.0.1:11434/api/chat", {
      method: "POST",
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(45000),
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        stream: false,
        think: false,
        format: extractSchema,
        options: { temperature: 0, num_ctx: 4096, num_predict: 384 },
        messages: [
          {
            role: "system",
            content:
              prompt +
              " Select one to three verbatim contiguous excerpts from supplied numbered evidence. Copy the text exactly, including punctuation. Do not paraphrase or add claims. Return only the schema. /no_think",
          },
          {
            role: "user",
            content: JSON.stringify({ question: question.slice(0, 1800), evidence }),
          },
        ],
      }),
    });
    if (!r.ok) throw Error("AI_LOCAL_PROVIDER");
    const raw = await r.text();
    if (raw.length > 64000) throw Error("AI_LOCAL_LIMIT");
    const j = JSON.parse(raw);
    if (j.done !== true || j.done_reason === "length" || typeof j.message?.content !== "string")
      throw Error("AI_LOCAL_INCOMPLETE");
    return {
      model,
      extracts: verifyExtracts(JSON.parse(j.message.content), evidence),
      usage:
        Number.isSafeInteger(j.prompt_eval_count) && Number.isSafeInteger(j.eval_count)
          ? { promptTokens: j.prompt_eval_count, completionTokens: j.eval_count }
          : null,
    };
  } finally {
    busy = false;
  }
}
