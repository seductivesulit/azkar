import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { evaluateRelease } from "./check-v2-release.mjs";
const load = (f) => JSON.parse(readFileSync("docs/v2/" + f, "utf8"));
const r = load("MASTER_REQUIREMENTS_REGISTER.json"),
  q = load("HUMAN_REVIEW_QUEUE.json"),
  b = load("PRODUCTION_BLOCKERS_REGISTER.json");
const v = evaluateRelease(r, q, b);
assert.equal(v.ready, false);
assert.equal(v.originalTotal, 90);
assert(v.open.length > 0 && v.pendingReview.length === 5 && v.unresolved.length > 0);
const missing = structuredClone(r);
missing.requirements.pop();
assert.throws(() => evaluateRelease(missing, q, b));
const falseAccepted = structuredClone(r);
falseAccepted.requirements[1].implementationStatus = "accepted";
falseAccepted.requirements[1].acceptanceEvidence = [];
assert.throws(() => evaluateRelease(falseAccepted, q, b));
console.log(
  "PASS fail-closed master release gate, missing requirement rejection and evidence validation",
);
