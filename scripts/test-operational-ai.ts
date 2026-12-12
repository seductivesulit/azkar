import assert from "node:assert/strict";
import {
  operationalCandidates,
  publicEvidence,
  providerOrder,
  safeQuestion,
} from "../src/lib/ai/governance/operational-policy";
import { runOperational, validateOperational } from "../src/lib/ai/orchestration/operational";
const env = {
  AZKAR_ENABLE_GROQ: "1",
  GROQ_API_KEY: "test",
  NVIDIA_API_KEY: "test",
  CLOUDFLARE_AI_TOKEN: "test",
  CLOUDFLARE_ACCOUNT_ID: "a".repeat(32),
  OPENROUTER_API_KEY: "test",
  AZKAR_GROQ_FREE_ACCOUNT_VERIFIED: "1",
  AZKAR_NVIDIA_FREE_ACCOUNT_VERIFIED: "1",
  AZKAR_CLOUDFLARE_FREE_ACCOUNT_VERIFIED: "1",
  AZKAR_OPENROUTER_FREE_ACCOUNT_VERIFIED: "1",
};
const source = {
  number: 1,
  source: "mhms",
  kind: "official-copy",
  url: "https://www.halal.gov.my/",
  title: "Public example",
  locator: "Fixture",
  text: "Fictional test example: retain the receiving record and verify the seal.",
};
const privateSource = {
  ...source,
  number: 2,
  source: "local-private",
  kind: "training-reference",
  text: "PRIVATE-TRAINING-STRING",
};
async function main() {
  assert.equal(providerOrder("training", "beginner", "English")[0], "nvidia");
  assert.equal(providerOrder("auditor", "advanced", "English")[0], "nvidia");
  assert.equal(providerOrder("knowledge", "beginner", "English")[0], "nvidia");
  assert.equal(providerOrder("multilingual", "advanced", "Arabic")[0], "nvidia");
  assert.deepEqual(
    new Set(
      operationalCandidates("hybrid", "training", "beginner", "English", env).map(
        (m) => m.provider,
      ),
    ),
    new Set(["groq", "nvidia", "cloudflare", "openrouter"]),
  );
  assert.equal(operationalCandidates("ollama", "training", "beginner", "English", env).length, 0);
  assert.deepEqual(
    publicEvidence([
      source,
      privateSource,
      { ...source, number: 3, url: "https://halal.gov.my.evil.test/" },
    ]).map((s) => s.number),
    [1],
  );
  assert(!safeQuestion("Contact person@example.test"));
  assert.throws(() =>
    validateOperational(
      {
        guidance: "Unsupported fictional fee [1]",
        extracts: [{ reference: 1, quote: "The imaginary fee is 987654 dollars" }],
      },
      publicEvidence([source]),
    ),
  );
  assert.throws(() =>
    validateOperational(
      { guidance: "Unsupported source [2]", extracts: [{ reference: 1, quote: source.text }] },
      publicEvidence([source]),
    ),
  );
  const serverQuote = validateOperational(
    { guidance: "Verify receiving records against the example [1].", references: [1] },
    publicEvidence([source]),
  );
  assert.equal(serverQuote.extracts[0].quote, source.text);
  assert.throws(() =>
    validateOperational(
      { guidance: "A fabricated reference [9]", references: [9] },
      publicEvidence([source]),
    ),
  );
  assert.throws(() =>
    validateOperational(
      { guidance: "A mismatched citation [2]", references: [1] },
      publicEvidence([source]),
    ),
  );
  assert.throws(() =>
    validateOperational(
      { guidance: "A duplicated citation [1]", references: [1, 1] },
      publicEvidence([source]),
    ),
  );
  assert.deepEqual(
    operationalCandidates("hybrid", "multilingual", "advanced", "Arabic", env)
      .slice(0, 4)
      .map((m) => m.provider),
    ["nvidia", "groq", "cloudflare", "openrouter"],
  );
  let calls = 0;
  const statuses: string[] = [];
  const request: typeof fetch = async (url, init) => {
    calls++;
    const body = String(init?.body);
    assert(!body.includes("PRIVATE-TRAINING-STRING"));
    assert(body.includes("How should I verify receiving records?"));
    if (String(url).includes("groq")) {
      const b = JSON.parse(body);
      assert.equal(b.reasoning_effort, "low");
      assert.equal(b.response_format.json_schema.strict, true);
    }
    if (String(url).includes("nvidia") || String(url).includes("groq"))
      return new Response("", { status: 429 });
    if (String(url).includes("/ai/run/")) {
      assert.equal(JSON.parse(body).response_format.type, "json_object");
      return Response.json({
        success: true,
        result: {
          response: JSON.stringify({
            guidance: "Verify the fictional record against the supplied example [1].",
            references: [1],
          }),
          usage: { prompt_tokens: 30, completion_tokens: 40 },
        },
      });
    }
    return Response.json({
      choices: [
        {
          finish_reason: "stop",
          message: {
            content: JSON.stringify({
              guidance: "Verify the fictional record against the supplied example [1].",
              extracts: [{ reference: 1, quote: source.text }],
            }),
          },
        },
      ],
      usage: { prompt_tokens: 30, completion_tokens: 40 },
    });
  };
  const input = {
    mode: "hybrid" as const,
    persona: "training" as const,
    question: "How should I verify receiving records?",
    language: "English",
    level: "beginner",
    references: [source, privateSource],
    env,
    reserve: async () => true,
    audit: async (a: { status: string }) => {
      statuses.push(a.status);
    },
    request,
  };
  const r = await runOperational(input);
  assert.equal(r.answer?.extracts[0].reference, 1);
  assert("provider" in r && r.provider === "cloudflare");
  assert.equal(calls, 3);
  assert(statuses.includes("AI_PROVIDER_429"));
  assert(statuses.includes("operational-success"));
  const before = calls;
  assert.equal(
    (await runOperational({ ...input, question: "Contact person@example.test" })).reason,
    "sensitive-input-local",
  );
  assert.equal((await runOperational({ ...input, reserve: async () => false })).answer, null);
  assert.equal(calls, before);
  console.log(
    "PASS operational routing across all four hosted providers, real question egress contract, public evidence isolation, quota, fallback and fabricated evidence rejection",
  );
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
