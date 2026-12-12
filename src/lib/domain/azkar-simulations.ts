import { scenarios } from "./azkar-training";
export const tracks = [
  {
    id: "management",
    title: "Owner and management",
    topics: ["governance", "submission", "capa", "training"],
  },
  {
    id: "executive",
    title: "Halal Executive and committee",
    topics: [
      "governance",
      "supplier",
      "risk",
      "audit",
      "traceability",
      "capa",
      "training",
      "submission",
      "lab-report",
      "material-source",
      "fatwa-context",
    ],
  },
  {
    id: "operations",
    title: "Production and warehouse",
    topics: ["supplier", "risk", "traceability", "training", "lab-report", "material-source"],
  },
  {
    id: "procurement",
    title: "Purchasing and supplier assurance",
    topics: ["supplier", "submission", "governance", "traceability", "material-source"],
  },
  {
    id: "administration",
    title: "Administration and records",
    topics: ["submission", "document", "training", "capa"],
  },
] as const;
type Question = {
  id: string;
  stage: string;
  title: string;
  prompt: string;
  choices: string[];
  correct: number;
  intent: string;
  evidence: string;
  feedback: string;
  critical: boolean;
  scheme?: string;
};
const base: Question[] = scenarios.map((s) => ({
  id: s.id,
  stage:
    (
      {
        governance: "Management interview",
        supplier: "Material and supplier review",
        risk: "Process walkthrough",
        audit: "Internal audit",
        traceability: "Traceability exercise",
        capa: "Closing meeting",
        training: "Personnel interview",
        submission: "Opening and scope",
      } as Record<string, string>
    )[s.id] ?? "Scheme-specific walkthrough",
  title: s.title,
  prompt: s.situation,
  choices: s.choices,
  correct: s.answer,
  intent: "Demonstrate control of " + s.title.toLowerCase() + " in the declared operation.",
  evidence:
    (
      {
        governance: "Appointment, policy, change approval and management records",
        supplier: "Material and manufacturer identity, certificate scope and delivery record",
        risk: "Process flow, risk review and verified control records",
        audit: "Audit plan, competence, independence and audit report",
        traceability: "Lot, quantity, stock, dispatch and reconciliation records",
        capa: "Finding, root cause, corrective implementation and effectiveness evidence",
        training: "Training plan, actual assessment and competence records",
        submission: "Applicant, site, SKU or service scope and supporting documents",
      } as Record<string, string>
    )[s.id] ?? "Applicable scheme evidence, site-specific procedures and recorded monitoring",
  feedback: s.feedback,
  critical: ["supplier", "risk", "traceability", "capa"].includes(s.id) || !!s.scheme,
  scheme: s.scheme,
}));
const additional: Question[] = [
  {
    id: "lab-report",
    stage: "Record verification",
    title: "Laboratory report authenticity",
    prompt:
      "A test report lacks the tested lot identifier and the laboratory's scope has not been checked.",
    choices: [
      "Treat the report as product certification",
      "Hold the conclusion, verify lab scope and link the sample and report to the actual lot",
      "Copy the lot number from a different report",
    ],
    correct: 1,
    intent: "Verify sample identity, laboratory scope and evidence integrity.",
    evidence:
      "Chain-of-custody record, sample receipt, method, accreditation scope, authenticated report and lot reconciliation",
    feedback:
      "A laboratory result is specific to the sample, method and scope; it is not a Halal certificate.",
    critical: true,
  },
  {
    id: "material-source",
    stage: "Material and supplier review",
    title: "Ingredient source ambiguity",
    prompt:
      "An E471 ingredient is labelled emulsifier but the manufacturer cannot confirm its feedstock.",
    choices: [
      "Approve based on the E-number alone",
      "Declare every E471 product impermissible",
      "Request manufacturer-specific origin, process and applicable certificate evidence before approval",
    ],
    correct: 2,
    intent: "Assess provenance without inferring religious status from chemical identity.",
    evidence:
      "Specification, source declaration, manufacturer site, process and applicable verified certificate",
    feedback: "Variable feedstocks require evidence-based review, not blanket classification.",
    critical: true,
  },
  {
    id: "cold-chain",
    stage: "Scheme-specific walkthrough",
    scheme: "logistics",
    title: "Cold-chain excursion",
    prompt:
      "A reefer logger shows a temperature excursion during transport; the driver reports no issue.",
    choices: [
      "Preserve telemetry, hold affected goods as appropriate and investigate against validated limits",
      "Delete the reading",
      "Release based only on the driver's account",
    ],
    correct: 0,
    intent: "Evaluate telemetry integrity and product-specific handling controls.",
    evidence:
      "Logger calibration, agreed temperature limits, event history, custody and documented disposition",
    feedback:
      "Use verified records and competent disposition; a temperature excursion alone does not establish a Halal ruling.",
    critical: true,
  },
  {
    id: "seal-handover",
    stage: "Scheme-specific walkthrough",
    scheme: "logistics",
    title: "Seal and custody discrepancy",
    prompt: "At the receiving warehouse the seal identifier differs from the dispatch record.",
    choices: [
      "Edit the dispatch record to match",
      "Segregate the shipment and reconcile custody, seal events and authorized release",
      "Ignore if the package looks clean",
    ],
    correct: 1,
    intent: "Reconcile physical identity and chain of custody.",
    evidence:
      "Dispatch manifest, seal history, handover record, exception investigation and release approval",
    feedback:
      "Do not overwrite the original event; document the discrepancy and verified resolution.",
    critical: true,
  },
  {
    id: "fatwa-context",
    stage: "Document review",
    title: "Fatwa jurisdiction and context",
    prompt:
      "A public religious answer from overseas conflicts with a local applicable certification requirement.",
    choices: [
      "Treat all online answers as equivalent",
      "Select the most convenient answer",
      "Check jurisdiction, effective date, facts, authoritative local sources and refer unresolved conflicts to competent review",
    ],
    correct: 2,
    intent: "Distinguish religious references from applicable Malaysian authority.",
    evidence: "Original fatwa reference, authority, date, applicability and documented escalation",
    feedback:
      "Do not convert a foreign or contextual religious opinion into a binding Malaysian certification decision.",
    critical: false,
  },

  {
    id: "document",
    stage: "Document review",
    title: "Controlled documents",
    prompt: "An approved SOP in the register differs from the copy being used by an operator.",
    choices: [
      "Use either version",
      "Reconcile versions, withdraw obsolete copies and verify implementation",
      "Change the approval date retrospectively",
    ],
    correct: 1,
    intent: "Confirm document control and effective implementation.",
    evidence: "Approved version, distribution record, revision history and observation",
    feedback: "Resolve the mismatch and verify the current approved instruction is used.",
    critical: false,
  },
  {
    id: "premises-inspection",
    stage: "Premises inspection",
    title: "Physical controls",
    prompt: "An undocumented shared area creates a potential cross-contact risk during handling.",
    choices: [
      "Document and assess the risk, contain affected operations and verify suitable controls",
      "Ignore it if there is no complaint",
      "Remove the area from the layout",
    ],
    correct: 0,
    intent: "Compare physical conditions against approved process and controls.",
    evidence: "Layout, walkthrough observations, risk review and containment records",
    feedback: "The actual layout and activities must be addressed by the site's controls.",
    critical: true,
  },
  {
    id: "storage-inspection",
    stage: "Storage inspection",
    title: "Storage identification",
    prompt: "Two lots in storage have indistinguishable labels and different verification status.",
    choices: [
      "Release the older lot first",
      "Assign both the same status",
      "Hold both until identity and status are reconciled",
    ],
    correct: 2,
    intent: "Verify physical identification, segregation and release controls.",
    evidence: "Inventory, lot labels, zone records, hold and release decisions",
    feedback: "Resolve identity and verification status before release.",
    critical: true,
  },
  {
    id: "record-check",
    stage: "Record verification",
    title: "Contemporaneous records",
    prompt:
      "A check was not recorded when performed; the team is asked to recreate it before audit.",
    choices: [
      "Create a backdated entry",
      "Record the actual discrepancy and investigate using legitimate evidence",
      "Ask someone to sign a blank form",
    ],
    correct: 1,
    intent: "Evaluate record integrity and truthful communication.",
    evidence: "Original records, incident record, investigation and approved correction",
    feedback: "Do not fabricate records. Identify the gap and use genuine evidence.",
    critical: true,
  },
  {
    id: "closing",
    stage: "Closing meeting",
    title: "Unresolved findings",
    prompt: "The mock audit has an unresolved critical evidence gap but a high overall score.",
    choices: [
      "Report the unresolved gap separately and prioritize containment and verification",
      "Declare readiness based on the score",
      "Hide the finding until after the actual audit",
    ],
    correct: 0,
    intent: "Verify escalation and transparent prioritization.",
    evidence: "Finding register, containment, action owner and effectiveness check",
    feedback: "A high exercise score cannot establish operational readiness.",
    critical: true,
  },
];
export const auditQuestions = [...base, ...additional];
export const stages = [
  "Opening and scope",
  "Document review",
  "Management interview",
  "Personnel interview",
  "Material and supplier review",
  "Process walkthrough",
  "Premises inspection",
  "Storage inspection",
  "Traceability exercise",
  "Record verification",
  "Scheme-specific walkthrough",
  "Internal audit",
  "Closing meeting",
];
export type SessionKind = "audit" | "competency";
export function questionSet(kind: SessionKind, scheme: string, track: string, level: string) {
  let selected = auditQuestions.filter((q) => !q.scheme || q.scheme === scheme);
  if (kind === "competency") {
    const t = tracks.find((t) => t.id === track);
    if (!t) throw Error("Unknown learning pathway");
    selected = selected.filter((q) => q.scheme || (t.topics as readonly string[]).includes(q.id));
    if (level === "advanced")
      selected = selected.concat(
        auditQuestions.filter(
          (q) =>
            ["premises-inspection", "record-check", "closing"].includes(q.id) &&
            !selected.includes(q),
        ),
      );
  }
  return selected.sort((a, b) => stages.indexOf(a.stage) - stages.indexOf(b.stage));
}
export type Response = { choice: number; evidence: string; notes: string };
export function validateResponses(input: unknown, questions: Question[]) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw Error("Invalid responses");
  const out: Record<string, Response> = {};
  for (const [id, v] of Object.entries(input)) {
    const q = questions.find((q) => q.id === id);
    if (!q || !v || typeof v !== "object") throw Error("Unknown question");
    const r = v as Record<string, unknown>;
    if (
      !Number.isInteger(r.choice) ||
      Number(r.choice) < 0 ||
      Number(r.choice) >= q.choices.length ||
      typeof r.evidence !== "string" ||
      r.evidence.length > 2000 ||
      typeof r.notes !== "string" ||
      r.notes.length > 2000
    )
      throw Error("Invalid response");
    out[id] = { choice: Number(r.choice), evidence: r.evidence.trim(), notes: r.notes.trim() };
  }
  return out;
}
export function exerciseResult(questions: Question[], responses: Record<string, Response>) {
  const results = questions.map((q) => ({
    id: q.id,
    stage: q.stage,
    title: q.title,
    question: q.prompt,
    intent: q.intent,
    expectedEvidence: q.evidence,
    answer: responses[q.id]?.choice ?? null,
    correct: responses[q.id]?.choice === q.correct,
    correctChoice: q.choices[q.correct],
    critical: q.critical,
    recordedEvidence: responses[q.id]?.evidence ?? "",
    notes: responses[q.id]?.notes ?? "",
    feedback: q.feedback,
  }));
  const answered = results.filter((r) => r.answer !== null).length,
    correct = results.filter((r) => r.correct).length,
    criticalErrors = results.filter((r) => r.critical && !r.correct).length;
  return {
    answered,
    total: results.length,
    correct,
    score: results.length ? Math.round((correct * 100) / results.length) : 0,
    criticalErrors,
    complete: answered === results.length,
    results,
  };
}
export function publicQuestions(questions: Question[]) {
  return questions.map(({ id, stage, title, prompt, choices, intent, evidence, critical }) => ({
    id,
    stage,
    title,
    prompt,
    choices,
    intent,
    evidence,
    critical,
  }));
}
