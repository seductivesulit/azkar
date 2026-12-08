import assert from "node:assert/strict";
import {
  answerMarkdown,
  validateAnswer,
  parseProfessionalMarkdown,
} from "../src/lib/domain/azkar-ai-answer";
import {
  questionSet,
  exerciseResult,
  publicQuestions,
  validateResponses,
  tracks,
} from "../src/lib/domain/azkar-simulations";
import { schemes } from "../src/lib/domain/azkar-journey";
const sample = {
  title: "Warehouse readiness",
  summary: "Verify identity and scope.",
  sections: [
    {
      heading: "Evidence",
      paragraphs: ["Check actual lot records."],
      bullets: ["Reconcile inventory"],
      references: [1],
    },
  ],
  table: {
    heading: "Controls",
    columns: ["Control", "Evidence"],
    rows: [["Receiving", "Delivery record"]],
  },
  actions: [
    {
      action: "Verify stock",
      owner: "Warehouse supervisor",
      evidence: "Stock register",
      priority: "high",
      references: [1],
    },
  ],
  uncertainties: ["Confirm applicable edition."],
  followUp: ["How do I prepare a mock recall?"],
};
const valid = validateAnswer(sample, 1);
assert(answerMarkdown(valid).includes("| Control | Evidence |"));
assert.throws(() =>
  validateAnswer({ ...sample, sections: [{ ...sample.sections[0], references: [9] }] }, 1),
);
assert.throws(() =>
  validateAnswer({ ...sample, table: { ...sample.table, rows: [["only one"]] } }, 1),
);
assert.throws(() => validateAnswer({ ...sample, sections: [], actions: [] }, 1));
for (const scheme of schemes) {
  const qs = questionSet("audit", scheme.id, "executive", "advanced");
  assert(qs.length >= 14);
  assert(publicQuestions(qs).every((q) => !("correct" in q)));
  const responses = Object.fromEntries(
    qs.map((q) => [q.id, { choice: q.correct, evidence: "", notes: "" }]),
  );
  assert.equal(exerciseResult(qs, validateResponses(responses, qs)).score, 100);
  assert(exerciseResult(qs, {}).criticalErrors > 0);
  for (const track of tracks)
    assert(questionSet("competency", scheme.id, track.id, "beginner").length > 0);
}
console.log(
  "PASS professional AI schema, reference validation, nine audit schemes and five role pathways",
);
const parsed = parseProfessionalMarkdown(
  "# Warehouse readiness\nCheck actual records [1].\n## Evidence\n- Verify identity [1].\n| Control | Record |\n|---|---|\n| Receiving | Delivery note |\n## Follow-up\n- How do I verify this?",
  1,
);
assert.equal(parsed.title, "Warehouse readiness");
assert.equal(parsed.table.rows.length, 1);
assert.equal(parsed.followUp.length, 1);
assert(parseProfessionalMarkdown("Test [99].", 1).uncertainties.length > 0);
