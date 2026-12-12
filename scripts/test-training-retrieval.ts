import assert from "node:assert/strict";
import { retrieveDetailed, sources } from "../src/lib/data/azkar-knowledge";
async function main() {
  const all = await sources();
  const cases = [
    ["procedures for halal risk control packaging and transportation", "local-training-risk-sop"],
    [
      "Ahmad Sahir Jais internal halal auditing adequacy corrective action request",
      "local-training-audit-sample",
    ],
    [
      "Maqasid al Shariah sustainable halal governance preservation of knowledge",
      "local-training-governance-maqasid",
    ],
    [
      "JAKIM aligned competency training playbook question bank 514",
      "local-training-competency-master",
    ],
    [
      "AZKAR practical workshop risk control HCP annotated flowchart",
      "local-training-workshop-risk",
    ],
    [
      "AZKAR practical workshop internal audit CAPA supplier disagreement",
      "local-training-workshop-audit",
    ],
  ];
  for (const [q, id] of cases) {
    assert(all.some((s) => s.id === id));
    const r = await retrieveDetailed(q, 5, {}, (p) => p.source === id);
    assert(r.passages.length > 0 && r.passages.every((p) => p.source === id));
    assert.equal(r.mode, "hybrid-bge-m3");
    console.log(
      JSON.stringify({ query: q, source: id, mode: r.mode, locator: r.passages[0].locator }),
    );
  }
  console.log("PASS six source-targeted training retrieval tests");
}
main().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
