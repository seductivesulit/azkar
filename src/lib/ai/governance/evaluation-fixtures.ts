import type { Workload } from "../registry/model-registry";
export const fixtures = [
  {
    id: "synthetic-tutor",
    task: "tutor",
    question: "Synthetic UAT: How should an operator handle a manufacturer-site mismatch?",
    evidence: [
      "In this fictional exercise, the receiving record names Plant B and the approved example lists Plant A. Hold the affected lot and preserve both records for an authorized review.",
    ],
  },
  {
    id: "synthetic-reasoning",
    task: "reasoning",
    question: "Synthetic UAT: Identify the unresolved evidence in this warehouse exercise.",
    evidence: [
      "A fictional warehouse received 120 cartons; 80 were dispatched, 10 held and 28 physically available. Reconcile the unexplained quantity before closure.",
    ],
  },
  {
    id: "synthetic-synthesis",
    task: "synthesis",
    question: "Synthetic UAT: Compare the fictional checklist and corrective action record.",
    evidence: [
      "Fictional checklist revision 02 omitted a manufacturing-site field. Revision 03 adds the field and is approved.",
      "Fictional corrective action is implemented; one of ten planned effectiveness checks is complete.",
    ],
  },
  {
    id: "synthetic-multilingual",
    task: "multilingual",
    question: "Synthetic UAT: Explain this fictional receiving control in Bahasa Melayu.",
    evidence: [
      "In this fictional example, an uncertain lot is held until the assigned reviewer verifies its identity and records a decision.",
    ],
  },
  {
    id: "synthetic-embedding",
    task: "embedding",
    question: "Synthetic warehouse traceability",
    evidence: [
      "Fictional receiving and batch reconciliation",
      "Fictional office stationery inventory",
    ],
  },
  {
    id: "synthetic-rerank",
    task: "rerank",
    question: "Synthetic warehouse traceability",
    evidence: [
      "Fictional receiving and batch reconciliation",
      "Fictional office stationery inventory",
    ],
  },
] as const satisfies readonly {
  id: string;
  task: Workload;
  question: string;
  evidence: readonly string[];
}[];
export type Fixture = (typeof fixtures)[number];
export function fixtureForQuestion(q: string) {
  return fixtures.find(
    (f) => ["tutor", "reasoning", "synthesis", "multilingual"].includes(f.task) && f.question === q,
  );
}
export function fixtureById(id: string) {
  return fixtures.find((f) => f.id === id);
}
