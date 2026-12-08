import { validateAnswer } from "./azkar-ai-answer";
const localSchema = {
  type: "object",
  properties: {
    title: { type: "string" },
    guidance: { type: "string" },
    references: { type: "array", items: { type: "integer" } },
  },
  required: ["title", "guidance", "references"],
  additionalProperties: false,
};
let active = false;
export async function askLocalModel(
  model: string,
  prompt: string,
  message: string,
  count: number,
  request: typeof fetch = fetch,
) {
  if (active) throw Error("AI_LOCAL_BUSY");
  // Single generation per application process; keep lexical tutoring independent of embedding loads.
  active = true;
  const start = Date.now();
  try {
    const response = await request("http://127.0.0.1:11434/api/chat", {
      method: "POST",
      redirect: "error",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(75000),
      body: JSON.stringify({
        model,
        stream: false,
        think: false,
        keep_alive: "5m",
        format: localSchema,
        options: { temperature: 0.1, num_ctx: 4096, num_predict: 384 },
        messages: [
          {
            role: "system",
            content:
              prompt +
              " Respond only with the compact JSON object: short title, guidance (maximum 110 words), and applicable numeric reference IDs. Do not include reasoning or unsupported claims. /no_think",
          },
          { role: "user", content: message },
        ],
      }),
    });
    if (!response.ok) throw Error("AI_LOCAL_PROVIDER");
    const raw = await response.text();
    if (raw.length > 120000) throw Error("AI_LOCAL_RESPONSE_LIMIT");
    const data = JSON.parse(raw);
    const content = data?.message?.content;
    if (
      data?.done !== true ||
      data.done_reason === "length" ||
      typeof content !== "string" ||
      !content.trim() ||
      content.length > 12000
    )
      throw Error("AI_LOCAL_INCOMPLETE");
    const parsed = JSON.parse(content);
    if (
      !parsed ||
      typeof parsed.title !== "string" ||
      typeof parsed.guidance !== "string" ||
      parsed.guidance.length > 1800 ||
      !Array.isArray(parsed.references)
    )
      throw Error("AI_LOCAL_FORMAT");
    const structured = validateAnswer(
      {
        title: parsed.title,
        summary: parsed.guidance,
        sections: [
          {
            heading: "Source evidence",
            paragraphs: [],
            bullets: [],
            references: parsed.references,
          },
        ],
        table: { heading: "", columns: [], rows: [] },
        actions: [],
        uncertainties: [],
        followUp: [],
      },
      count,
    );
    const usage =
      Number.isSafeInteger(data.prompt_eval_count) &&
      Number.isSafeInteger(data.eval_count) &&
      data.prompt_eval_count >= 0 &&
      data.eval_count >= 0
        ? { promptTokens: data.prompt_eval_count, completionTokens: data.eval_count }
        : null;
    console.info(
      "[azkar-ai] local completed",
      JSON.stringify({
        model,
        elapsedMs: Date.now() - start,
        loadMs: Math.round((data.load_duration || 0) / 1e6),
        promptMs: Math.round((data.prompt_eval_duration || 0) / 1e6),
        generationMs: Math.round((data.eval_duration || 0) / 1e6),
        usage,
      }),
    );
    return { structured, usage };
  } catch (e) {
    console.warn(
      "[azkar-ai] local fallback",
      JSON.stringify({
        elapsedMs: Date.now() - start,
        classification: e instanceof Error ? e.name : "Unknown",
      }),
    );
    throw e;
  } finally {
    active = false;
  }
}
