import assert from "node:assert/strict";
import { askLocalModel } from "../src/lib/domain/azkar-local-ai";
import {
  resolveAiProcessingMode,
  processingConfirmed,
} from "../src/lib/domain/azkar-ai-processing";
async function main() {
  assert.equal(resolveAiProcessingMode({ AZKAR_AI_PROVIDER: "ollama" }), "ollama");
  assert.equal(resolveAiProcessingMode({ AZKAR_AI_PROVIDER: "ollama", VERCEL: "1" }), "retrieval");
  assert.equal(
    resolveAiProcessingMode({
      AZKAR_AI_PROVIDER: "groq",
      AZKAR_ENABLE_GROQ: "1",
      GROQ_API_KEY: "synthetic-fixture",
    }),
    "groq",
  );
  assert.equal(resolveAiProcessingMode({ AZKAR_AI_PROVIDER: "groq" }), "retrieval");
  assert.equal(
    processingConfirmed("ollama", { confirmProcessing: true, confirmExternal: false }),
    true,
  );
  assert.equal(processingConfirmed("retrieval", { confirmExternal: true }), true);
  assert.equal(processingConfirmed("ollama", { confirmExternal: false }), false);
  assert.equal(
    processingConfirmed("groq", { confirmProcessing: true, confirmExternal: false }),
    false,
  );
  assert.equal(processingConfirmed("groq", { confirmExternal: true }), true);
  const content = JSON.stringify({
    title: "Evidence",
    guidance: "Check the source [1].",
    references: [1],
  });
  const mock: typeof fetch = async (url, init) => {
    assert.equal(url, "http://127.0.0.1:11434/api/chat");
    assert.equal(init?.redirect, "error");
    const b = JSON.parse(String(init?.body));
    assert.equal(b.think, false);
    assert.equal(b.stream, false);
    assert.equal(b.model, "qwen3:4b");
    assert.equal(b.options.num_ctx, 4096);
    assert.equal(b.options.num_predict, 384);
    assert(b.format.properties.guidance);
    return new Response(
      JSON.stringify({
        done: true,
        done_reason: "stop",
        message: { content },
        prompt_eval_count: 12,
        eval_count: 20,
      }),
    );
  };
  const r = await askLocalModel("qwen3:4b", "system", "question", 1, mock);
  assert.equal(r.structured.title, "Evidence");
  assert.deepEqual(r.usage, { promptTokens: 12, completionTokens: 20 });
  await assert.rejects(askLocalModel("qwen3:4b", "system", "question", 0, mock));
  await assert.rejects(
    askLocalModel(
      "qwen3:4b",
      "system",
      "question",
      1,
      async () =>
        new Response(JSON.stringify({ done: true, done_reason: "length", message: { content } })),
    ),
  );
  await assert.rejects(
    askLocalModel(
      "qwen3:4b",
      "system",
      "question",
      1,
      async () => new Response(JSON.stringify({ done: true, message: { content: "not JSON" } })),
    ),
  );
  let release!: () => void;
  const wait = new Promise<void>((r) => (release = r));
  const first = askLocalModel("qwen3:4b", "system", "question", 1, async (...args) => {
    await wait;
    return mock(...args);
  });
  await assert.rejects(askLocalModel("qwen3:4b", "system", "question", 1, mock), /AI_LOCAL_BUSY/);
  release();
  await first;
  console.log(
    "PASS compact local Ollama schema, bounded citations, single process generation, failure handling",
  );
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
