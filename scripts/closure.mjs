import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { evaluateRelease } from "./check-v2-release.mjs";
const done = new Set(["ACCEPTED", "PRODUCTION_VERIFIED"]);
const read = (p) => JSON.parse(readFileSync(p, "utf8"));
export function loadClosure() {
  return {
    closure: read("ops/closure/MASTER_CLOSURE_REGISTER.json"),
    legacy: read("docs/v2/MASTER_REQUIREMENTS_REGISTER.json"),
    review: read("docs/v2/HUMAN_REVIEW_QUEUE.json"),
    blockers: read("docs/v2/PRODUCTION_BLOCKERS_REGISTER.json"),
    gates: read("ops/closure/ACCEPTANCE_GATES.json"),
    graph: read("ops/closure/DEPENDENCY_GRAPH.json"),
  };
}
export function validateClosure({ closure, legacy, gates, graph }) {
  const records = closure.requirements,
    byId = new Map(records.map((r) => [r.id, r]));
  assert.equal(byId.size, records.length, "Duplicate requirement IDs");
  assert.equal(closure.originalCount, 90);
  assert.equal(legacy.requirements.length, 90);
  for (const r of legacy.requirements) {
    const n = byId.get(r.id);
    assert(n, "Missing original " + r.id);
    assert.equal(n.description, r.originalRequirement);
    assert.equal(
      done.has(n.state),
      r.implementationStatus === "accepted",
      "Acceptance mismatch " + r.id,
    );
  }
  const allowed = new Set(closure.stateVocabulary);
  assert.equal(new Set(gates.gates.map((g) => g.id)).size, 9, "Nine gates required");
  for (const r of records) {
    assert(allowed.has(r.state), "Unknown state " + r.id);
    assert(
      gates.gates.some((g) => g.id === r.workstream),
      "Unknown workstream " + r.id,
    );
    assert(
      Array.isArray(r.dependencies) &&
        Array.isArray(r.evidence) &&
        Array.isArray(r.testIdentifiers) &&
        Array.isArray(r.failureHistory) &&
        r.acceptanceCriteria.length > 0,
    );
    for (const d of r.dependencies) assert(byId.has(d) && d !== r.id, "Invalid dependency " + d);
    if (done.has(r.state)) {
      assert.equal(r.completionStatus, "ACCEPTED");
      assert(r.evidence.length, "Missing acceptance evidence " + r.id);
    } else {
      assert.equal(r.completionStatus, "OPEN");
      assert(
        typeof r.nextAction === "string" && r.nextAction.length > 0,
        "Missing next action " + r.id,
      );
    }
  }
  const active = new Set(),
    visited = new Set();
  function visit(id) {
    assert(!active.has(id), "Dependency cycle " + id);
    if (visited.has(id)) return;
    active.add(id);
    for (const d of byId.get(id).dependencies) visit(d);
    active.delete(id);
    visited.add(id);
  }
  for (const id of byId.keys()) visit(id);
  const actual = records.flatMap((r) => r.dependencies.map((d) => d + "->" + r.id)).sort();
  assert.deepEqual(
    graph.edges.map((e) => e.from + "->" + e.to).sort(),
    actual,
    "Dependency graph mismatch",
  );
  return byId;
}
export function nextTasks(data) {
  const byId = validateClosure(data),
    eligible = new Set([
      "DISCOVERED",
      "READY",
      "IN_PROGRESS",
      "IMPLEMENTED",
      "TESTING",
      "VALIDATION_FAILED",
      "REMEDIATION_REQUIRED",
      "TECHNICALLY_VALIDATED",
      "DEPLOYED",
    ]);
  return data.closure.requirements
    .filter(
      (r) => eligible.has(r.state) && r.dependencies.every((d) => done.has(byId.get(d).state)),
    )
    .sort(
      (a, b) => a.wave - b.wave || a.priority.localeCompare(b.priority) || a.id.localeCompare(b.id),
    );
}
export function closureReport(data) {
  validateClosure(data);
  const legacy = evaluateRelease(data.legacy, data.review, data.blockers);
  const unresolved = data.closure.requirements.filter((r) => !done.has(r.state));
  const gates = data.gates.gates.filter((g) => g.state !== "ACCEPTED" || !g.evidence?.length);
  const failure = unresolved.some((r) => r.state === "VALIDATION_FAILED");
  return {
    status: failure
      ? "FAILED"
      : legacy.ready && !unresolved.length && !gates.length
        ? "ACCEPTED"
        : "BLOCKED",
    originalAccepted: legacy.originalAccepted,
    originalTotal: 90,
    total: data.closure.requirements.length,
    accepted: data.closure.requirements.length - unresolved.length,
    eligible: nextTasks(data).length,
    unresolvedGates: gates.map((g) => g.id),
    pendingReviews: legacy.pendingReview,
    targetGaps: legacy.targetGaps,
  };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const data = loadClosure(),
      command = process.argv[2] || "next";
    if (command === "validate") {
      validateClosure(data);
      console.log("PASS closure register, dependencies, original requirement reconciliation");
    } else if (command === "next") {
      console.log(
        JSON.stringify(
          nextTasks(data).map((r) => ({
            id: r.id,
            state: r.state,
            workstream: r.workstream,
            nextAction: r.nextAction,
          })),
          null,
          2,
        ),
      );
    } else if (command === "report" || command === "verify") {
      const result = closureReport(data);
      console.log(JSON.stringify(result, null, 2));
      if (command === "verify" && result.status !== "ACCEPTED") process.exitCode = 1;
    } else throw Error("Use validate, next, report or verify");
  } catch (e) {
    console.error(e.message);
    process.exitCode = 2;
  }
}
