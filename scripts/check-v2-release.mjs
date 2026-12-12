import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
export const countsByPhase = { P0: 20, P1: 15, P2: 20, P3: 20, P4: 15 };
const allowed = new Set([
  "not started",
  "in progress",
  "implemented but untested",
  "technically validated",
  "content review pending",
  "security review pending",
  "deployment pending",
  "accepted",
  "blocked",
]);
export function evaluateRelease(register, review, blockers) {
  assert.equal(register.originalCount, 90);
  assert(Array.isArray(register.requirements));
  const expected = Object.entries(countsByPhase).flatMap(([p, n]) =>
    Array.from({ length: n }, (_, i) => p + "-" + String(i + 1).padStart(2, "0")),
  );
  const ids = register.requirements.map((r) => r.id);
  assert.equal(new Set(ids).size, ids.length, "Duplicate requirement ID");
  for (const id of expected) assert(ids.includes(id), "Missing " + id);
  for (const r of register.requirements) {
    assert(allowed.has(r.implementationStatus), "Invalid status " + r.id);
    if (r.implementationStatus === "accepted") {
      assert(r.acceptanceEvidence?.length > 0, "Accepted without evidence " + r.id);
      assert.equal(r.remainingBlockers?.length, 0, "Accepted with unresolved blockers " + r.id);
    }
  }
  assert(Array.isArray(review.items));
  assert(Array.isArray(blockers.blockers));
  const open = register.requirements
    .filter((r) => r.implementationStatus !== "accepted")
    .map((r) => r.id);
  const pendingReview = review.items.filter((r) => r.state !== "PUBLISHED").map((r) => r.id);
  const unresolved = blockers.blockers.filter((b) => b.state !== "ACCEPTED").map((b) => b.id);
  const targets = register.expandedMandate.targets;
  const completed = blockers.acceptedTargetCounts || {};
  const targetGaps = Object.entries(targets)
    .filter(([k, n]) => !Number.isSafeInteger(completed[k]) || completed[k] < n)
    .map(([key, target]) => ({ key, target, accepted: completed[key] ?? null }));
  return {
    ready: !open.length && !pendingReview.length && !unresolved.length && !targetGaps.length,
    originalAccepted: expected.filter((id) => !open.includes(id)).length,
    originalTotal: 90,
    allAccepted: register.requirements.length - open.length,
    allTotal: register.requirements.length,
    open,
    pendingReview,
    unresolved,
    targetGaps,
  };
}
if (process.argv[1]?.endsWith("check-v2-release.mjs")) {
  const load = (f) => JSON.parse(readFileSync("docs/v2/" + f, "utf8"));
  const result = evaluateRelease(
    load("MASTER_REQUIREMENTS_REGISTER.json"),
    load("HUMAN_REVIEW_QUEUE.json"),
    load("PRODUCTION_BLOCKERS_REGISTER.json"),
  );
  console.log(JSON.stringify(result, null, 2));
  if (!process.argv.includes("--report") && !result.ready) process.exitCode = 1;
}
