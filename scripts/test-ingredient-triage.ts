import assert from "node:assert/strict";
import {
  triageMaterial,
  evidenceKeys,
  type Material,
  type EvidenceKey,
} from "../src/lib/domain/azkar-ingredient-triage";
const evidence = Object.fromEntries(evidenceKeys.map((k) => [k, true])) as Record<
  EvidenceKey,
  boolean
>;
const base: Material = { name: "citric acid", origin: "plant", certificate: "matched", evidence };
assert.equal(triageMaterial(base).status, "READY_FOR_DOCUMENT_REVIEW");
assert.equal(triageMaterial({ ...base, certificate: "expired" }).status, "HOLD_FOR_REVIEW");
assert.equal(triageMaterial({ ...base, certificate: "mismatch" }).status, "HOLD_FOR_REVIEW");
assert.equal(triageMaterial({ ...base, name: "E471" }).status, "SPECIALIST_REVIEW");
assert.equal(
  triageMaterial({ ...base, name: "gelatin", origin: "animal" }).status,
  "SPECIALIST_REVIEW",
);
assert.equal(
  triageMaterial({ ...base, evidence: { ...evidence, process: false } }).status,
  "EVIDENCE_INCOMPLETE",
);
assert.equal(triageMaterial({ ...base, certificate: "missing" }).status, "EVIDENCE_INCOMPLETE");
assert.equal(triageMaterial({ ...base, origin: "unknown" }).status, "SPECIALIST_REVIEW");
assert.equal(triageMaterial(base).reviewOnly, true);
assert.throws(() => triageMaterial({ ...base, name: " " }));
console.log("Ingredient evidence triage: passed");
