import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";

// Synthetic-only qualification. No customer records, regulatory corpus or credentials in output.
const url = "https://integrate.api.nvidia.com/v1/chat/completions";
const model = "nvidia/nemotron-3.5-lightning-30b-a3b";
const id = "TEST-123",
  value = "BLUE-742";
const tool = {
  type: "function",
  function: {
    name: "lookup_fixture",
    description: "Look up a synthetic fixture by exact ID",
    parameters: {
      type: "object",
      properties: { id: { type: "string" } },
      required: ["id"],
      additionalProperties: false,
    },
  },
};
const messages = [
  {
    role: "system",
    content:
      "You are a synthetic tool-use test. Call lookup_fixture with the requested ID. After receiving the tool result, answer with its exact value only.",
  },
  { role: "user", content: "Look up TEST-123 and return its exact value." },
];
async function complete(request, key, body) {
  const t = performance.now();
  const r = await request(url, {
    method: "POST",
    redirect: "error",
    cache: "no-store",
    headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(45000),
    body: JSON.stringify({ model, temperature: 0, max_tokens: 2048, stream: false, ...body }),
  });
  if (!r.ok) throw Error("HTTP_" + r.status);
  const d = await r.json();
  const choice = d?.choices?.[0];
  if (!choice?.message) throw Error("MISSING_CHOICE");
  return { choice, elapsedMs: Math.round(performance.now() - t) };
}
export async function qualify(request, key) {
  const first = await complete(request, key, { messages, tools: [tool], tool_choice: "auto" });
  const c = first.choice.message,
    t = c.tool_calls?.[0];
  if (
    first.choice.finish_reason !== "tool_calls" ||
    c.tool_calls?.length !== 1 ||
    t?.function?.name !== "lookup_fixture" ||
    typeof t.id !== "string" ||
    !t.id
  )
    throw Error("UNEXPECTED_TOOL_CALL");
  let args;
  try {
    args = JSON.parse(t.function.arguments);
  } catch {
    throw Error("INVALID_ARGUMENTS");
  }
  if (
    !args ||
    typeof args !== "object" ||
    Array.isArray(args) ||
    Object.keys(args).length !== 1 ||
    args.id !== id
  )
    throw Error("INVALID_ARGUMENTS");
  const assistant = {
    role: "assistant",
    content: c.content ?? null,
    tool_calls: [t],
    ...(typeof c.reasoning_content === "string" ? { reasoning_content: c.reasoning_content } : {}),
  };
  const second = await complete(request, key, {
    messages: [
      ...messages,
      assistant,
      { role: "tool", tool_call_id: t.id, content: JSON.stringify({ id, value }) },
      { role: "user", content: "Now return only the exact value from the tool result." },
    ],
  });
  if (
    second.choice.finish_reason !== "stop" ||
    second.choice.message.content?.trim() !== value ||
    second.choice.message.tool_calls?.length
  )
    throw Error("EVIDENCE_RETURN_FAILED");
  return {
    model,
    toolSelection: "pass",
    arguments: "pass",
    evidenceReturn: "pass",
    firstMs: first.elapsedMs,
    secondMs: second.elapsedMs,
  };
}
async function selfTest() {
  const valid = {
    finish_reason: "tool_calls",
    message: {
      content: null,
      tool_calls: [
        {
          id: "fixture-call",
          type: "function",
          function: { name: "lookup_fixture", arguments: JSON.stringify({ id }) },
        },
      ],
    },
  };
  const final = { finish_reason: "stop", message: { content: value } };
  function mock(first = valid, second = final) {
    let n = 0;
    return async (_url, opts) => {
      assert.equal(_url, url);
      const b = JSON.parse(opts.body);
      n++;
      if (n === 1) {
        assert.equal(b.tools[0].function.name, "lookup_fixture");
        return Response.json({ choices: [first] });
      }
      assert.equal(b.messages.at(-2).tool_call_id, "fixture-call");
      assert.deepEqual(JSON.parse(b.messages.at(-2).content), { id, value });
      assert.equal(b.tools, undefined);
      return Response.json({ choices: [second] });
    };
  }
  assert.equal((await qualify(mock(), "synthetic")).evidenceReturn, "pass");
  await assert.rejects(
    qualify(
      mock({
        ...valid,
        message: {
          ...valid.message,
          tool_calls: [
            { ...valid.message.tool_calls[0], function: { name: "unknown", arguments: "{}" } },
          ],
        },
      }),
      "synthetic",
    ),
    /UNEXPECTED_TOOL_CALL/,
  );
  await assert.rejects(
    qualify(
      mock({
        ...valid,
        message: {
          ...valid.message,
          tool_calls: [
            {
              ...valid.message.tool_calls[0],
              function: { name: "lookup_fixture", arguments: '{"id":"wrong"}' },
            },
          ],
        },
      }),
      "synthetic",
    ),
    /INVALID_ARGUMENTS/,
  );
  await assert.rejects(
    qualify(mock(valid, { finish_reason: "stop", message: { content: "wrong" } }), "synthetic"),
    /EVIDENCE_RETURN_FAILED/,
  );
  await assert.rejects(
    qualify(mock(valid, { finish_reason: "length", message: { content: value } }), "synthetic"),
    /EVIDENCE_RETURN_FAILED/,
  );
  await assert.rejects(
    qualify(async () => new Response("", { status: 429 }), "synthetic"),
    /HTTP_429/,
  );
  console.log(JSON.stringify({ selfTest: "pass", cases: 6 }));
}
try {
  if (process.argv.includes("--live")) {
    if (!process.env.NVIDIA_API_KEY) throw Error("NVIDIA_KEY_MISSING");
    console.log(JSON.stringify(await qualify(fetch, process.env.NVIDIA_API_KEY)));
  } else await selfTest();
} catch (e) {
  const safe =
    e instanceof Error &&
    /^(HTTP_\d+|MISSING_CHOICE|UNEXPECTED_TOOL_CALL|INVALID_ARGUMENTS|EVIDENCE_RETURN_FAILED|NVIDIA_KEY_MISSING)$/.test(
      e.message,
    )
      ? e.message
      : "QUALIFICATION_FAILED";
  console.error(JSON.stringify({ status: "fail", code: safe }));
  process.exitCode = 1;
}
