import assert from "node:assert/strict";
import { verifyExtracts } from "../src/lib/ai/governance/grounded-claims";
import { researchPlan, discoveryUrl } from "../src/lib/ai/governance/research-policy";
import { research } from "../src/lib/ai/orchestration/research";
import { specialistIds, specialistInstructions } from "../src/lib/domain/azkar-specialist-prompts";
async function main() {
  const e = [
    {
      number: 1,
      text: "The fictional training exercise records BLUE-742 and retains both records.",
    },
  ];
  assert.deepEqual(
    verifyExtracts(
      { extracts: [{ reference: 1, quote: "records BLUE-742 and retains both records." }] },
      e,
    ),
    [{ reference: 1, quote: "records BLUE-742 and retains both records." }],
  );
  for (const bad of [
    { extracts: [{ reference: 1, quote: "The authority requires an imaginary fee of 987654." }] },
    { extracts: [{ reference: 2, quote: e[0].text }] },
    { extracts: [{ reference: 1, quote: e[0].text }], extra: "invented" },
    { extracts: [] },
  ])
    assert.throws(() => verifyExtracts(bad, e));
  assert.equal(specialistIds.length, 24);
  for (const id of specialistIds) assert(specialistInstructions[id].length > 50);
  assert(researchPlan("What is the latest warehouse amendment?", "logistics", 6).needed);
  assert(!researchPlan("Explain the warehouse process", "logistics", 6).needed);
  assert(researchPlan("Explain the warehouse process", "logistics", 0).needed);
  for (const url of [
    "http://halal.gov.my/",
    "https://halal.gov.my.evil.test/",
    "https://127.0.0.1/",
    "https://user@halal.gov.my/",
  ])
    assert.equal(discoveryUrl(url), null);
  assert.equal(discoveryUrl("https://www.halal.gov.my/#fragment"), "https://www.halal.gov.my/");
  let network = 0;
  const env = {
    NODE_ENV: "test",
    AZKAR_TAVILY_FREE_ACCOUNT_VERIFIED: "1",
    AZKAR_ENABLE_WEB_SEARCH: "1",
    TAVILY_API_KEY: "fixture",
  } as NodeJS.ProcessEnv;
  const request: typeof fetch = async (_url, opts) => {
    network++;
    const b = JSON.parse(String(opts?.body));
    assert(!b.query.includes("private@example.test"));
    assert.equal(b.search_depth, "basic");
    return Response.json({
      results: [
        { title: "Test publisher", url: "https://www.halal.gov.my/" },
        { title: "Untrusted", url: "https://evil.test/" },
      ],
    });
  };
  const disabled = await research(
    "latest warehouse private@example.test",
    "logistics",
    6,
    async () => false,
    env,
    request,
  );
  assert.equal(disabled.status, "quota-exhausted");
  assert.equal(network, 0);
  const enabled = await research(
    "latest warehouse private@example.test",
    "logistics",
    6,
    async (r) => {
      assert.equal(r[0].amount, 3);
      return true;
    },
    env,
    request,
  );
  assert.equal(network, 3);
  assert.equal(enabled.status, "discovery-complete");
  assert(!enabled.candidates.some((x) => x.url.includes("evil.test")));
  console.log(
    "PASS 24 specialist registry, exact extract adversarial rejection, freshness trigger, safe discovery URL policy, fixed public topic queries, quota pre-reservation and mocked three-pass search",
  );
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
