import { practiceDiagrams } from "./practice-diagrams";
import { additionalLessons } from "./academy-v2-practice-additions";
export type Choice = {
  id: string;
  label: string;
  feedback: string;
  critical: boolean;
  points: number;
  next: string | null;
};
export type Node = { id: string; prompt: string; evidence: string[]; choices: Choice[] };
export type Lesson = {
  id: string;
  faculty: string;
  title: string;
  minutes: number;
  version: string;
  status: "REVIEW_PENDING";
  objectives: string[];
  prerequisite: string;
  concept: string;
  advanced: string;
  workflow: string[];
  example: string;
  mistakes: string[];
  assignment: string;
  evidenceChecklist: string[];
  glossary: { term: string; definition: string }[];
  summary: string;
  revision: string;
  source: { title: string; url: string; scope: string };
  nodes: Node[];
};
const c = (
  id: string,
  label: string,
  feedback: string,
  next: string | null,
  points = 1,
  critical = false,
): Choice => ({ id, label, feedback, next, points, critical });
export const lessons: Lesson[] = [
  {
    id: "supplier-scope",
    faculty: "F07",
    title: "Supplier evidence: reconcile identity before release",
    minutes: 18,
    version: "2026-12-08-v1",
    status: "REVIEW_PENDING",
    objectives: [
      "Reconcile ingredient, manufacturer and site identities across records.",
      "Distinguish a current certificate from evidence covering the actual delivery.",
      "Document containment, escalation and authorized disposition.",
    ],
    prerequisite: "Basic knowledge of material approval and supplier records.",
    concept:
      "A document can be genuine and current yet fail to cover the material that has arrived. Connect the physical lot to the approved material, actual manufacturer and relevant supporting evidence. A discrepancy calls for investigation rather than an automatic religious classification.",
    advanced:
      "Separate supplier (commercial counterparty), manufacturer (production entity), manufacturing site, grade, formulation, batch identity and certificate scope. Trade names are not unique identifiers. A site change may require reassessment even when specifications appear unchanged. Preserve original records and apply the site's authorized hold/release procedure.",
    workflow: [
      "Identify actual lot",
      "Compare approved material records",
      "Check applicable manufacturer and site evidence",
      "Hold unresolved material and investigate",
      "Record verified authorized disposition",
    ],
    example:
      "Synthetic case: Plant A is approved for grade X, lot L-100, but delivery names Plant B. Record the mismatch, block the lot in training inventory, obtain site-specific evidence and route to the responsible reviewer.",
    mistakes: [
      "Treating expiry date as proof of scope.",
      "Assuming a distributor is the manufacturer.",
      "Backdating the register.",
      "Equating an unresolved gap with a universal Halal/Haram determination.",
    ],
    assignment:
      "Prepare a discrepancy record including lot ID, original records, issue, containment, reviewer, missing evidence and pending disposition.",
    evidenceChecklist: [
      "Approved material register",
      "Manufacturer/site identity",
      "Specification and grade",
      "Applicable certificate scope or accepted evidence",
      "Delivery and lot record",
      "Authorized disposition",
    ],
    glossary: [
      {
        term: "Scope",
        definition:
          "Entities, products, activities and locations covered by a document or assessment.",
      },
      {
        term: "Containment",
        definition: "Temporary control of affected material during investigation.",
      },
    ],
    summary: "Reconcile identity, scope and traceability before a decision.",
    revision:
      "Tomorrow, explain why a current certificate may fail to support an actual delivery and reconstruct the workflow.",
    source: {
      title: "MS 1500:2019 — MySOL catalogue",
      url: "https://mysol.jsm.gov.my/customer/search-catalogue?keyword=1500&page=1",
      scope:
        "Catalogue identity only; original internal practice, not a clause interpretation. Verify applicable authorized text before actual compliance use.",
    },
    nodes: [
      {
        id: "receive",
        prompt:
          "100 kg of emulsifier arrives. The approved register names Plant A; delivery names Plant B. Production requests immediate release.",
        evidence: [
          "Approved E-01 | Plant A | grade X",
          "DN-106 | Plant B | grade X | lot L-100",
          "C-01 | current | Plant A",
        ],
        choices: [
          c(
            "hold",
            "Record discrepancy and hold the lot.",
            "Correct containment; site identity remains unresolved.",
            "held",
          ),
          c(
            "release",
            "Release using current certificate and update later.",
            "Critical error: certificate site does not match delivery.",
            "released",
            0,
            true,
          ),
        ],
      },
      {
        id: "held",
        prompt:
          "Distributor declares Plant B is a contract manufacturer. Certificate still names Plant A. What evidence is needed?",
        evidence: ["Declaration D-02 | Plant B", "C-01 | Plant A", "Lot held"],
        choices: [
          c(
            "verify",
            "Obtain applicable site-specific evidence and reconcile lot and approved change.",
            "Correct. Declaration alone does not establish scope.",
            "disposition",
          ),
          c(
            "declaration",
            "Accept declaration and release.",
            "Critical error: site evidence remains unresolved.",
            "disposition",
            0,
            true,
          ),
        ],
      },
      {
        id: "released",
        prompt: "20 kg were issued to batch B-20. 80 kg remain. What is the recovery action?",
        evidence: ["Issue I-101 | 20 kg | B-20", "Stock 80 kg", "Site scope unresolved"],
        choices: [
          c(
            "contain",
            "Hold remaining stock and trace and contain affected batch; escalate.",
            "Correct recovery. Earlier release error remains recorded.",
            "disposition",
          ),
          c(
            "edit",
            "Edit delivery record to Plant A.",
            "Critical error: destroys the original evidence trail.",
            "disposition",
            0,
            true,
          ),
        ],
      },
      {
        id: "disposition",
        prompt: "Plant B coverage remains unresolved. How do you close the record?",
        evidence: ["Investigation: unresolved", "No authorized disposition"],
        choices: [
          c(
            "pending",
            "Keep investigation open and request competent review.",
            "Correct. Do not fabricate approval.",
            null,
          ),
          c(
            "close",
            "Mark approved to close purchase order.",
            "Critical error: administrative closure is not authorization.",
            null,
            0,
            true,
          ),
        ],
      },
    ],
  },
  {
    id: "warehouse-reconciliation",
    faculty: "F13",
    title: "Warehouse lot reconciliation and custody exceptions",
    minutes: 20,
    version: "2026-12-08-v1",
    status: "REVIEW_PENDING",
    objectives: [
      "Reconcile incoming, dispatched, held and remaining quantities.",
      "Distinguish physical identification from inventory status.",
      "Investigate seal or stock discrepancies using preserved evidence.",
    ],
    prerequisite: "Basic receiving, stock and dispatch records.",
    concept:
      "Traceability connects incoming goods to their movement, location and disposition. Inventory totals alone are insufficient when lot identity or custody records remain uncertain.",
    advanced:
      "Separate unit conversions, quantity balance, lot identity, custody transfers and authorized disposition. A balance may reconcile numerically even when the wrong lot was dispatched. Corroborate movements against physical labels and original records; do not interpret a seal discrepancy alone as a religious ruling.",
    workflow: [
      "Verify inbound identity",
      "Assign recorded location and status",
      "Reconcile issues and dispatches by lot",
      "Hold unexplained discrepancies",
      "Document investigation and disposition",
    ],
    example:
      "Synthetic W-001: 120 cartons received, 80 dispatched, 10 held. Expected available stock is 30. Physical count is 28. Investigate two missing cartons; held stock remains separately accounted for.",
    mistakes: [
      "Adding held stock to available stock.",
      "Treating unexplained shortfall as rounding.",
      "Overwriting seal records.",
      "Using aggregate counts without lot identity.",
    ],
    assignment:
      "Create a lot balance and custody exception report with system/physical counts, holds, variance, investigator and closure status.",
    evidenceChecklist: [
      "Inbound record and lot ID",
      "Location and hold register",
      "Dispatch/custody history",
      "Physical count",
      "Original exception log",
      "Authorized disposition",
    ],
    glossary: [
      {
        term: "Lot reconciliation",
        definition:
          "Comparison of received quantities with recorded movements, dispositions and stock.",
      },
      {
        term: "Custody",
        definition: "Accountability for possession and movement of identified goods.",
      },
    ],
    summary: "Reconcile quantity and identity, preserving exceptions until verified.",
    revision:
      "Calculate expected available stock for 150 received, 90 dispatched and 15 held. Explain why numeric agreement alone does not establish custody integrity.",
    source: {
      title: "MS 2400-2:2019 — MySOL catalogue",
      url: "https://mysol.jsm.gov.my/preview-file/eyJpdiI6Imp4Tk5zQmd6Z09rYlNCK2hSYlB6Y0E9PSIsInZhbHVlIjoidUpDVVFIN1U0cytlK0tqK0xqRW1Ndz09IiwibWFjIjoiMWJlMzQ0Y2QyNzZmNmU3YjgyYzY5M2M2YWQzOTZjYTZlMDE2NTVjNmE0YjYwZWI3MGExZDViMzFlYjliOWFiYyJ9",
      scope:
        "Catalogue scope concerns warehouse assurance. Synthetic training case, not verified normative clause text.",
    },
    nodes: [
      {
        id: "balance",
        prompt:
          "120 cartons received, 80 dispatched, 10 held; physical available count 28. What is the unexplained difference?",
        evidence: ["Inbound 120", "Dispatch 80", "Held 10", "Available 28"],
        choices: [
          c(
            "two",
            "Two cartons short: expected 30, observed 28.",
            "Correct: 120 - 80 - 10 = 30; 30 - 28 = 2.",
            "investigate",
          ),
          c(
            "twelve",
            "Twelve short, excluding held stock.",
            "Held stock remains accountable. Recalculate.",
            "recount",
            0,
          ),
        ],
      },
      {
        id: "investigate",
        prompt: "Loader says two cartons may have moved to staging without a scan. Next action?",
        evidence: ["Variance 2", "Verbal statement", "Dispatch record unchanged"],
        choices: [
          c(
            "inspect",
            "Check staging, lot labels and original records; retain discrepancy.",
            "Correct. Corroborate verbal statements.",
            "seal",
          ),
          c(
            "adjust",
            "Adjust count to 30 without inspection.",
            "Critical error: false verified inventory.",
            "seal",
            0,
            true,
          ),
        ],
      },
      {
        id: "recount",
        prompt: "Held stock is ten, separately counted. What is total expected remaining stock?",
        evidence: ["120 - 80", "Held 10 | available 28"],
        choices: [
          c(
            "forty",
            "40 expected, 38 observed; investigate two.",
            "Correct recalculation; original error remains recorded.",
            "seal",
          ),
          c(
            "thirty",
            "30 expected; close discrepancy.",
            "Critical error: held goods are still accountable.",
            "seal",
            0,
            true,
          ),
        ],
      },
      {
        id: "seal",
        prompt:
          "Receiving shows seal S-202 but dispatch shows S-201; no authorized change record. Next action?",
        evidence: ["Dispatch S-201", "Receipt S-202", "No approved change"],
        choices: [
          c(
            "reconcile",
            "Preserve records, hold affected shipment as appropriate and investigate.",
            "Correct; reconcile custody before authorized disposition.",
            null,
          ),
          c(
            "overwrite",
            "Overwrite dispatch seal to match receipt.",
            "Critical error: original custody record must remain intact.",
            null,
            0,
            true,
          ),
        ],
      },
    ],
  },
];
lessons.push(...additionalLessons);
function nodeView(n: Node) {
  return {
    id: n.id,
    prompt: n.prompt,
    evidence: n.evidence,
    choices: n.choices.map(({ id, label }) => ({ id, label })),
  };
}
export function lessonView(id: string) {
  const l = lessons.find((x) => x.id === id);
  if (!l) return null;
  const { nodes, ...content } = l;
  return {
    ...content,
    diagram: practiceDiagrams[id as keyof typeof practiceDiagrams] ?? null,
    entry: nodeView(nodes[0]),
  };
}
export function evaluatePractice(id: string, version: string, choices: unknown) {
  const l = lessons.find((x) => x.id === id && x.version === version);
  if (
    !l ||
    !Array.isArray(choices) ||
    choices.length > 3 ||
    !choices.every((x) => typeof x === "string")
  )
    throw Error("Invalid practice path");
  let n: Node | null = l.nodes[0];
  const feedback: {
    stage: string;
    choice: string;
    feedback: string;
    critical: boolean;
    points: number;
  }[] = [];
  for (const id of choices) {
    if (!n) throw Error("Path already complete");
    const c: Choice | undefined = n.choices.find((x) => x.id === id);
    if (!c) throw Error("Invalid choice");
    feedback.push({
      stage: n.id,
      choice: c.id,
      feedback: c.feedback,
      critical: c.critical,
      points: c.points,
    });
    n = c.next ? (l.nodes.find((x) => x.id === c.next) ?? null) : null;
  }
  const complete = n === null;
  const critical = feedback.some((x) => x.critical);
  return {
    complete,
    critical,
    score: complete
      ? Math.round((100 * feedback.reduce((s, x) => s + x.points, 0)) / feedback.length)
      : null,
    remediation: complete && (critical || feedback.some((x) => !x.points)),
    feedback,
    next: n ? nodeView(n) : null,
  };
}
