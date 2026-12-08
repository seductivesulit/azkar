import assert from "node:assert/strict";
import {
  curricula,
  publicCurriculum,
  gradeCurriculum,
  practicalRubric,
} from "../src/lib/domain/azkar-curriculum";
assert.equal(curricula.length, 11);
assert.equal(
  curricula.reduce((n, c) => n + c.questions.length, 0),
  66,
);
assert.equal(
  practicalRubric.reduce((n, r) => n + r.weight, 0),
  100,
);
for (const c of curricula) {
  const pub = publicCurriculum(c.id)!;
  assert(pub.questions.every((q) => !("correct" in q)));
  const a = Object.fromEntries(c.questions.map((q) => [q.id, q.correct]));
  assert.equal(gradeCurriculum(c.id, a).score, 100);
  assert.equal(
    gradeCurriculum(c.id, Object.fromEntries(c.questions.map((q) => [q.id, (q.correct + 1) % 3])))
      .passed,
    false,
  );
  assert.throws(() => gradeCurriculum(c.id, {}));
}
console.log(
  "PASS 11 structured curricula, 66 server-graded questions, answer protection and rubric bounds",
);
