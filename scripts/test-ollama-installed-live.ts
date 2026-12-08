import assert from "node:assert/strict";
import {
  selectGroundedExtracts,
  selectLocalModel,
} from "../src/lib/ai/orchestration/local-grounded";
async function main() {
  assert.equal(selectLocalModel(["qwen3:8b", "unapproved"]), "qwen3:8b");
  assert.equal(selectLocalModel(["unapproved"]), null);
  const evidence = [
    {
      number: 1,
      text: "The fictional warehouse maintains a receiving record for each incoming consignment.",
    },
  ];
  const r = await selectGroundedExtracts(
    "Synthetic test. Return a verbatim excerpt.",
    "What record does the fictional warehouse maintain?",
    evidence,
  );
  assert(r.extracts.length > 0);
  console.log(
    JSON.stringify({
      status: "PASS",
      provider: "ollama",
      model: r.model,
      extracts: r.extracts.length,
      usage: r.usage,
    }),
  );
}
main().catch((e) => {
  console.error(e instanceof Error ? e.message : "LOCAL_TEST_FAILED");
  process.exitCode = 1;
});
