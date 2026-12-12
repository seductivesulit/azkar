import { performance } from "node:perf_hooks";
const url = "https://integrate.api.nvidia.com/v1/chat/completions",
  model = "nvidia/nemotron-3.5-lightning-30b-a3b";
const tools = [
  {
    type: "function",
    function: {
      name: "lookup_fixture",
      description: "Look up a synthetic test record",
      parameters: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
    },
  },
];
const messages = [
  {
    role: "system",
    content:
      "This is a synthetic software test. Use lookup_fixture to obtain the value of TEST-123. Do not guess.",
  },
  { role: "user", content: "What is the value for TEST-123?" },
];
const base = { model, temperature: 0, max_tokens: 1024, stream: false };
async function ask(b) {
  const t = performance.now();
  const r = await fetch(url, {
    method: "POST",
    redirect: "error",
    headers: {
      Authorization: "Bearer " + process.env.NVIDIA_API_KEY,
      "Content-Type": "application/json",
    },
    signal: AbortSignal.timeout(30000),
    body: JSON.stringify(b),
  });
  if (!r.ok) return { http: r.status, ms: Math.round(performance.now() - t) };
  const d = await r.json();
  return { http: r.status, c: d.choices?.[0], ms: Math.round(performance.now() - t) };
}
const first = await ask({ ...base, messages, tools, tool_choice: "auto" }),
  a = first.c?.message,
  t = a?.tool_calls?.[0];
if (
  !t ||
  t.function?.name !== "lookup_fixture" ||
  JSON.parse(t.function.arguments).id !== "TEST-123"
)
  throw Error("INITIAL_PROBE_FAILED");
const assistant = {
  role: "assistant",
  content: a.content ?? null,
  tool_calls: a.tool_calls,
  ...(a.reasoning_content ? { reasoning_content: a.reasoning_content } : {}),
};
const history = [
  ...messages,
  assistant,
  { role: "tool", tool_call_id: t.id, content: '{"id":"TEST-123","value":"BLUE-742"}' },
];
const variants = [
  ["original", { ...base, messages: history, tools, tool_choice: "none" }],
  ["remove_tool_choice_only", { ...base, messages: history, tools }],
  ["remove_tools_and_choice", { ...base, messages: history }],
  [
    "extra_user_instruction_only",
    {
      ...base,
      messages: [
        ...history,
        { role: "user", content: "Now return only the exact value from the tool result." },
      ],
      tools,
      tool_choice: "none",
    },
  ],
  [
    "larger_budget_only",
    { ...base, max_tokens: 4096, messages: history, tools, tool_choice: "none" },
  ],
  [
    "thinking_off_only",
    {
      ...base,
      messages: history,
      tools,
      tool_choice: "none",
      chat_template_kwargs: { enable_thinking: false },
    },
  ],
  [
    "revised_profile",
    {
      ...base,
      max_tokens: 4096,
      top_p: 1,
      messages: history,
      tools,
      tool_choice: "auto",
      parallel_tool_calls: true,
      chat_template_kwargs: { enable_thinking: false },
    },
  ],
];
for (const [variant, b] of variants) {
  try {
    const x = await ask(b),
      m = x.c?.message;
    console.log(
      JSON.stringify({
        variant,
        http: x.http,
        finish: x.c?.finish_reason ?? null,
        hasEvidence: typeof m?.content === "string" && m.content.includes("BLUE-742"),
        contentLength: m?.content?.length ?? 0,
        additionalToolCalls: m?.tool_calls?.length ?? 0,
        ms: x.ms,
      }),
    );
  } catch (e) {
    console.log(JSON.stringify({ variant, error: e.name }));
  }
}
