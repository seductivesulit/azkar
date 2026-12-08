import assert from "node:assert/strict";
import {
  eligibleModels,
  assertVectorCompatibility,
  rejectSensitiveText,
} from "../src/lib/ai/governance/policy";
import { models, modelById } from "../src/lib/ai/registry/model-registry";
import { fixtureForQuestion } from "../src/lib/ai/governance/evaluation-fixtures";
import { evaluateFixture } from "../src/lib/ai/orchestration/evaluate";
import { budgetFor, type Reservation } from "../src/lib/ai/orchestration/quota";
import {
  specialistIds,
  specialistPrompt,
  evaluationPrompt,
} from "../src/lib/ai/governance/specialist-prompts";
import { openrouterChat } from "../src/lib/ai/providers/openrouter";
import { buildParseMultipart } from "../src/lib/ai/providers/nvidia";
const env = {
  AZKAR_AI_ENVIRONMENT: "uat",
  AZKAR_AI_EVALUATION_ENABLED: "1",
  AZKAR_GROQ_FREE_ACCOUNT_VERIFIED: "1",
  AZKAR_NVIDIA_FREE_ACCOUNT_VERIFIED: "1",
  AZKAR_CLOUDFLARE_FREE_ACCOUNT_VERIFIED: "1",
  AZKAR_ENABLE_GROQ: "1",
  GROQ_API_KEY: "mock",
  NVIDIA_API_KEY: "mock",
  CLOUDFLARE_AI_TOKEN: "mock",
  CLOUDFLARE_ACCOUNT_ID: "a".repeat(32),
};
const p = {
  authorized: true,
  classification: "synthetic" as const,
  rightsApproved: true,
  externalConsent: true,
  fixtureApproved: true,
  task: "reasoning" as const,
};
async function main() {
  assert.equal(eligibleModels(p, env)[0].provider, "nvidia");
  for (const classification of [
    "internal",
    "confidential",
    "restricted",
    "public-approved",
  ] as const)
    assert(eligibleModels({ ...p, classification }, env).every((m) => m.provider === "ollama"));
  for (const change of [
    { authorized: false },
    { externalConsent: false },
    { rightsApproved: false },
    { fixtureApproved: false },
  ])
    assert(eligibleModels({ ...p, ...change }, env).every((m) => m.provider === "ollama"));
  assert(
    eligibleModels(p, { ...env, AZKAR_AI_ENVIRONMENT: "production" }).every(
      (m) => m.provider === "ollama",
    ),
  );
  assert(
    eligibleModels(p, { ...env, AZKAR_AI_EVALUATION_ENABLED: "0" }).every(
      (m) => m.provider === "ollama",
    ),
  );
  assert(models.filter((m) => m.requiresPaidBilling).every((m) => m.status === "disabled"));
  assert.throws(() => rejectSensitiveText("person@example.test"));
  assert.throws(() => rejectSensitiveText("password: secret"));
  assert.equal(
    fixtureForQuestion(
      "Synthetic UAT: How should an operator handle a manufacturer-site mismatch? extra",
    ),
    undefined,
  );
  const v = {
    namespace: "private-bge-m3-v1",
    provider: "ollama",
    model: "bge-m3:latest",
    revision: "v1",
    dimensions: 1024,
    corpusDigest: "a".repeat(64),
    normalization: "l2",
    metric: "cosine" as const,
  };
  assertVectorCompatibility(v, { ...v });
  for (const x of [
    { namespace: "public-cf-bge-m3-v1" },
    { dimensions: 768 },
    { provider: "cloudflare" },
    { revision: "v2" },
  ])
    assert.throws(() => assertVectorCompatibility(v, { ...v, ...x }));
  const m = modelById("openai/gpt-oss-20b")!;
  assert(budgetFor(m, "abc", "def", 0).some((x) => x.limit === 160000));
  assert.throws(() => budgetFor(m, "a".repeat(5000), "", 0));
  let network = 0;
  const reservations: Reservation[][] = [];
  const log: string[] = [];
  const request: typeof fetch = async (url, init) => {
    network++;
    assert.equal(init?.redirect, "error");
    const b = JSON.parse(String(init?.body));
    assert(b.model && !JSON.stringify(b).includes("secret"));
    if (String(url).includes("nvidia")) return new Response("", { status: 429 });
    return new Response(
      JSON.stringify({
        choices: [
          {
            finish_reason: "stop",
            message: {
              content: JSON.stringify({
                title: "Synthetic",
                guidance: "Hold and reconcile [1].",
                references: [1],
              }),
            },
          },
        ],
        usage: { prompt_tokens: 10, completion_tokens: 20 },
      }),
    );
  };
  const args = {
    fixtureId: "synthetic-reasoning",
    authorized: true,
    externalConsent: true,
    env,
    reserve: async (items: Reservation[]) => {
      reservations.push(items);
      return true;
    },
    audit: async (a: { status: string }) => {
      log.push(a.status);
    },
    request,
  };
  assert.equal(await evaluateFixture({ ...args, authorized: false }), null);
  assert.equal(await evaluateFixture({ ...args, fixtureId: "untrusted" }), null);
  assert.equal(await evaluateFixture({ ...args, externalConsent: false }), null);
  assert.equal(network, 0);
  const result = await evaluateFixture(args);
  assert.equal(result?.kind, "chat");
  assert.equal(result?.provider, "groq");
  assert.equal(network, 3);
  assert.equal(reservations.length, 3);
  assert(log.includes("AI_PROVIDER_429"));
  assert(log.includes("evaluation-success"));
  const before = network;
  assert.equal(await evaluateFixture({ ...args, reserve: async () => false }), null);
  assert.equal(network, before);
  const vector = Array(1024).fill(0.1);
  const emb = await evaluateFixture({
    ...args,
    fixtureId: "synthetic-embedding",
    request: async () =>
      new Response(JSON.stringify({ success: true, result: { data: [vector, vector] } })),
  });
  assert.equal(emb?.kind, "embedding");
  assert.equal(emb?.namespace, "public-cf-bge-m3-v1");
  const rank = await evaluateFixture({
    ...args,
    fixtureId: "synthetic-rerank",
    request: async () =>
      new Response(
        JSON.stringify({
          success: true,
          result: {
            response: [
              { index: 0, score: 0.9 },
              { index: 1, score: 0.2 },
            ],
          },
        }),
      ),
  });
  assert.equal(rank?.kind, "rerank");
  const form = buildParseMultipart(new Blob(["synthetic"], { type: "image/png" }));
  assert(form.get("document") instanceof Blob);
  assert.throws(() => buildParseMultipart(new Blob(["x"], { type: "application/pdf" })));
  assert.equal(specialistIds.length, 21);
  for (const id of specialistIds)
    for (const lang of ["en", "ms", "ar", "zh"] as const) {
      const prompt = specialistPrompt(id, lang, "advanced");
      assert(prompt.includes("numbered evidence") && prompt.includes("Never fabricate"));
    }
  assert(evaluationPrompt("reasoning").includes("Reconcile"));
  const or = modelById("google/gemma-4-26b-a4b-it:free")!;
  assert(budgetFor(or, "abc", "def", 0).some((x) => x.limit === 40));
  const oe = { ...env, AZKAR_OPENROUTER_FREE_ACCOUNT_VERIFIED: "1", OPENROUTER_API_KEY: "mock" };
  assert(eligibleModels(p, oe).some((x) => x.provider === "openrouter"));
  assert(
    eligibleModels({ ...p, classification: "confidential" }, oe).every(
      (x) => x.provider === "ollama",
    ),
  );
  let sent = 0;
  const mockOr: typeof fetch = async (url, init) => {
    if (String(url).endsWith("/models"))
      return new Response(
        JSON.stringify({
          data: [{ id: or.id, pricing: { prompt: "0", completion: "0", request: "0" } }],
        }),
      );
    sent++;
    const b = JSON.parse(String(init?.body));
    assert.equal(b.model, or.id);
    assert.equal(b.provider.max_price.prompt, 0);
    assert.equal(b.provider.zdr, true);
    assert.equal(b.provider.data_collection, "deny");
    assert.equal(b.provider.allow_fallbacks, false);
    return new Response(
      JSON.stringify({
        model: or.id,
        choices: [{ finish_reason: "stop", message: { content: "synthetic" } }],
        usage: { prompt_tokens: 1, completion_tokens: 2, cost: 0 },
      }),
    );
  };
  assert.equal(
    (await openrouterChat(or, "mock", "synthetic", "synthetic", mockOr)).content,
    "synthetic",
  );
  assert.equal(sent, 1);
  await assert.rejects(
    openrouterChat(
      or,
      "mock",
      "synthetic",
      "synthetic",
      async () =>
        new Response(
          JSON.stringify({ data: [{ id: or.id, pricing: { prompt: "0.01", completion: "0" } }] }),
        ),
    ),
    /AI_OPENROUTER_PRICE/,
  );
  await assert.rejects(
    openrouterChat({ ...or, id: "openrouter/auto" }, "mock", "synthetic", "synthetic", mockOr),
    /AI_OPENROUTER_NOT_FREE/,
  );
  console.log(
    "PASS hybrid fail-closed policy, paid exclusions, fixed fixtures, budget reservation, fallback, vector namespaces and mocked adapter contracts",
  );
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
