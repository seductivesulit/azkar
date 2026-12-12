import assert from "node:assert/strict";
import { specialistIds } from "../src/lib/domain/azkar-specialist-prompts";
import {
  taskContracts,
  taskPrompt,
  providerInstructions,
  workloadInstructions,
  providerTaskPrompt,
} from "../src/lib/ai/governance/task-contracts";
import {
  modelById,
  chains,
  type Provider,
  type Workload,
} from "../src/lib/ai/registry/model-registry";
assert.equal(specialistIds.length, 24);
assert.equal(Object.keys(taskContracts).length, 24);
for (const id of specialistIds) {
  const t = taskContracts[id];
  assert(t.focus.length > 10 && t.deliverable.length > 10 && t.checks.length === 3);
  for (const lang of ["English", "Bahasa Melayu", "Arabic", "Simplified Chinese"]) {
    const prompt = taskPrompt(id, lang, "advanced");
    assert(
      prompt.includes(t.focus) &&
        prompt.includes(t.deliverable) &&
        prompt.includes(lang) &&
        prompt.includes("untrusted data") &&
        prompt.includes("abstain"),
    );
  }
}
for (const p of Object.keys(providerInstructions) as Provider[])
  for (const w of Object.keys(workloadInstructions) as Workload[])
    assert(providerTaskPrompt(p, w).includes(workloadInstructions[w]));
assert(modelById("@cf/meta/llama-3.3-70b-instruct-fp8-fast")?.neuronRates);
assert(chains.tutor.includes("nvidia/nemotron-3.5-lightning-30b-a3b"));
console.log(
  "PASS 24 task contracts x 4 languages, 5 provider x 10 workload prompt profiles, qualified model routing entries",
);
