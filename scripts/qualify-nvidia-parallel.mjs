import { performance } from "node:perf_hooks";
const model = "nvidia/nemotron-3.5-lightning-30b-a3b";
const url = "https://integrate.api.nvidia.com/v1/chat/completions";
const key = process.env.NVIDIA_API_KEY;
const tools = [
  {
    type: "function",
    function: {
      name: "lookup_fixture",
      description:
        "Read a synthetic record by exact ID. The tool returns either an authoritative value or a recoverable error with a corrected ID.",
      parameters: {
        type: "object",
        properties: { id: { type: "string" } },
        required: ["id"],
        additionalProperties: false,
      },
    },
  },
];
async function call(messages) {
  const start = performance.now();
  const res = await fetch(url, {
    method: "POST",
    redirect: "error",
    headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(45000),
    body: JSON.stringify({
      model,
      messages,
      tools,
      tool_choice: "auto",
      parallel_tool_calls: true,
      temperature: 0,
      top_p: 1,
      max_tokens: 4096,
      stream: false,
      chat_template_kwargs: { enable_thinking: false },
    }),
  });
  if (!res.ok) throw Error("HTTP_" + res.status);
  const x = await res.json();
  const c = x.choices?.[0];
  if (!c?.message) throw Error("MISSING_CHOICE");
  return { c, ms: Math.round(performance.now() - start) };
}
function parse(c, n) {
  if (c.finish_reason !== "tool_calls" || c.message.tool_calls?.length !== n)
    throw Error(
      "EXPECTED_" + n + "_CALLS_GOT_" + (c.message.tool_calls?.length ?? 0) + "_" + c.finish_reason,
    );
  const ids = new Set();
  return c.message.tool_calls.map((t) => {
    if (
      typeof t.id !== "string" ||
      !t.id ||
      ids.has(t.id) ||
      t.type !== "function" ||
      t.function?.name !== "lookup_fixture"
    )
      throw Error("INVALID_TOOL");
    ids.add(t.id);
    let a;
    try {
      a = JSON.parse(t.function.arguments);
    } catch {
      throw Error("INVALID_JSON");
    }
    if (
      !a ||
      typeof a !== "object" ||
      Array.isArray(a) ||
      Object.keys(a).length !== 1 ||
      typeof a.id !== "string"
    )
      throw Error("INVALID_ARGS");
    return { t, id: a.id };
  });
}
function append(messages, c, calls, resolve) {
  const a = c.message;
  messages.push({
    role: "assistant",
    content: a.content ?? null,
    tool_calls: a.tool_calls,
    ...(typeof a.reasoning_content === "string" && a.reasoning_content
      ? { reasoning_content: a.reasoning_content }
      : {}),
  });
  for (const { t, id } of calls)
    messages.push({ role: "tool", tool_call_id: t.id, content: JSON.stringify(resolve(id)) });
}
async function trial(i) {
  let stage = "initial",
    ms = [];
  const a = "A-" + i,
    b = "B-" + i,
    correct = b + "-R",
    av = "BLUE-" + (740 + i),
    bv = "GREEN-" + (840 + i);
  const state = new Map();
  const messages = [
    {
      role: "system",
      content:
        "Synthetic qualification only. First issue exactly two independent lookup_fixture calls in the SAME assistant response, one per requested ID. After receiving all results, if a tool reports a corrected ID, retry only that ID once using the tool. When both values are known, return exactly the two values separated by a single comma, A first, B second. Do not guess.",
    },
    {
      role: "user",
      content:
        "Retrieve " +
        a +
        " and " +
        b +
        " in parallel now. Return both exact values from the tools.",
    },
  ];
  try {
    const x = await call(messages);
    ms.push(x.ms);
    const calls = parse(x.c, 2);
    if (
      new Set(calls.map((v) => v.id)).size !== 2 ||
      !calls.some((v) => v.id === a) ||
      !calls.some((v) => v.id === b)
    )
      throw Error("INITIAL_IDS");
    append(messages, x.c, calls, (id) => {
      if (id === a) {
        state.set(a, av);
        return { ok: true, id, value: av };
      }
      return { ok: false, error: "INVALID_ID", corrected_id: correct, retryable: true };
    });
    stage = "recovery";
    const y = await call(messages);
    ms.push(y.ms);
    const retry = parse(y.c, 1);
    if (retry[0].id !== correct || calls.some((v) => v.t.id === retry[0].t.id))
      throw Error("INVALID_RETRY");
    append(messages, y.c, retry, (id) => {
      state.set(id, bv);
      return { ok: true, id, value: bv };
    });
    stage = "termination";
    const z = await call(messages);
    ms.push(z.ms);
    if (
      z.c.finish_reason !== "stop" ||
      z.c.message.tool_calls?.length ||
      z.c.message.content?.trim() !== av + "," + bv
    )
      throw Error("FINAL_MISMATCH");
    if (state.size !== 2 || state.get(a) !== av || state.get(correct) !== bv)
      throw Error("STATE_MISMATCH");
    return { trial: i, pass: true, stage: "complete", ms, stateVerified: true };
  } catch (e) {
    return {
      trial: i,
      pass: false,
      stage,
      code: String(e.message)
        .replace(/[^A-Z0-9_]/gi, "")
        .slice(0, 100),
      ms,
    };
  }
}
if (!key) throw Error("NVIDIA_KEY_MISSING");
const results = [];
for (let i = 1; i <= 5; i++) {
  const r = await trial(i);
  results.push(r);
  console.log(JSON.stringify(r));
}
const passed = results.filter((r) => r.pass).length;
console.log(JSON.stringify({ model, passed, total: 5, gate: passed === 5 ? "PASS" : "FAIL" }));
process.exitCode = passed === 5 ? 0 : 1;
