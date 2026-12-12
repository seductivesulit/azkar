import assert from "node:assert/strict";
import { faculties, roles } from "../src/lib/domain/academy-v2-catalogue";
import { lessons, lessonView, evaluatePractice } from "../src/lib/domain/academy-v2-practice";
assert.equal(faculties.length, 24);
assert.equal(roles.length, 30);
assert.equal(new Set(faculties.map((f) => f.id)).size, 24);
let paths = 0;
for (const l of lessons) {
  assert.equal(l.status, "REVIEW_PENDING");
  assert(
    l.objectives.length >= 3 &&
      l.concept.length > 100 &&
      l.workflow.length >= 5 &&
      l.evidenceChecklist.length >= 5,
  );
  const view = lessonView(l.id)!;
  assert(!("nodes" in view));
  assert(view.entry.choices.every((c) => !("points" in c) && !("next" in c)));
  const visit = (nodeId: string | null, path: string[]) => {
    if (!nodeId) {
      const r = evaluatePractice(l.id, l.version, path);
      assert(r.complete);
      assert.equal(r.feedback.length, 3);
      assert.equal(
        r.critical,
        r.feedback.some((f) => f.critical),
      );
      paths++;
      return;
    }
    const n = l.nodes.find((x) => x.id === nodeId)!;
    assert(n && path.length < 3);
    for (const c of n.choices) visit(c.next, [...path, c.id]);
  };
  visit(l.nodes[0].id, []);
}
const l = lessons[0];
assert.equal(evaluatePractice(l.id, l.version, ["hold", "verify", "pending"]).score, 100);
const bad = evaluatePractice(l.id, l.version, ["release", "contain", "pending"]);
assert(bad.critical && bad.remediation);
assert.throws(() => evaluatePractice(l.id, l.version, ["hold", "contain"]));
assert.throws(() => evaluatePractice(l.id, "invalid", []));
assert.throws(() => evaluatePractice(l.id, l.version, ["hold", "verify", "pending", "pending"]));
assert.equal(lessons.length, 5);
assert.equal(paths, 40);
console.log(
  "PASS 40 review-only practice paths across five lessons, critical errors and hidden answer keys",
);
