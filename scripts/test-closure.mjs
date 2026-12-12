import assert from "node:assert/strict";
import { loadClosure, validateClosure, nextTasks, closureReport } from "./closure.mjs";
const d = loadClosure();
assert.equal(validateClosure(d).size, 94);
assert.equal(closureReport(d).status, "BLOCKED");
assert.equal(
  closureReport(d).originalAccepted,
  d.legacy.requirements.filter((r) => r.implementationStatus === "accepted").length,
);
assert(nextTasks(d).every((r) => r.state !== "ACCEPTED" && r.state !== "HUMAN_REVIEW_REQUIRED"));
const dup = structuredClone(d);
dup.closure.requirements.push(dup.closure.requirements[0]);
assert.throws(() => validateClosure(dup));
const drift = structuredClone(d);
drift.closure.requirements[0].state = "READY";
assert.throws(() => validateClosure(drift));
const cycle = structuredClone(d);
cycle.closure.requirements[0].dependencies = ["P0-02"];
cycle.closure.requirements[1].dependencies = ["P0-01"];
assert.throws(() => validateClosure(cycle));
const failure = structuredClone(d);
failure.closure.requirements[1].state = "VALIDATION_FAILED";
assert.equal(closureReport(failure).status, "FAILED");
console.log(
  "PASS V3 closure validation, duplicate/cycle/drift detection, dependency scheduling, fail-closed acceptance",
);
