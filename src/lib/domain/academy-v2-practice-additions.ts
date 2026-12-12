import type { Choice, Lesson } from "./academy-v2-practice";
const c = (
  id: string,
  label: string,
  feedback: string,
  next: string | null,
  points = 1,
  critical = false,
): Choice => ({ id, label, feedback, next, points, critical });
const context = {
  title: "MS 1500:2019 — MySOL catalogue",
  url: "https://mysol.jsm.gov.my/customer/search-catalogue?keyword=1500&page=1",
  scope:
    "Catalogue identity only. Original synthetic operational practice; no clause-specific interpretation or certification decision. Applicable authorized requirements and site procedures must be independently reviewed.",
};
export const additionalLessons: Lesson[] = [
  {
    id: "capa-effectiveness",
    faculty: "F14",
    title: "Corrective action: prove that the failure will not recur",
    minutes: 22,
    version: "2026-12-08-v1",
    status: "REVIEW_PENDING",
    objectives: [
      "Separate containment, correction and corrective action.",
      "Test a root-cause hypothesis against original evidence.",
      "Evaluate effectiveness using a defined observation window and evidence.",
    ],
    prerequisite: "Basic internal audit and nonconformity terminology.",
    concept:
      "Correcting a missing record does not establish why the record was missing or whether the same failure will recur. An effective corrective-action process protects affected operations immediately, investigates the causes, introduces a suitable control and verifies that it works.",
    advanced:
      "Distinguish an observation from its cause and from an inference. A training attendance sheet may support delivery of training but does not prove the control is effective. Compare alternative explanations using dated records and interviews. Define an owner, due date, outcome measure and independent verification. Do not backdate or invent evidence.",
    workflow: [
      "Identify affected scope and contain",
      "Preserve original evidence",
      "Investigate contributing causes",
      "Implement owned corrective actions",
      "Verify effectiveness before closure",
    ],
    example:
      "A synthetic receiving review found three of twelve records missing the manufacturer-site check. The operator had received training, but the checklist lacked a mandatory site field. The team preserves the original three records, investigates the checklist design and trial-tests the updated control across later receipts.",
    mistakes: [
      "Equating completed training with proven effectiveness.",
      "Blaming an individual without investigating control design.",
      "Recreating missing historic records as if contemporaneous.",
      "Closing an NCR because a deadline has passed.",
    ],
    assignment:
      "Prepare an NCR and CAPA record. Describe affected scope, containment, source evidence, competing causal hypotheses, action owner, completion criteria, observation period and independent verification. Leave closure pending until actual evidence supports it.",
    evidenceChecklist: [
      "Original NCR and affected receipt IDs",
      "Containment record",
      "Evidence supporting the causal explanation",
      "Approved corrective-action plan",
      "Implementation record",
      "Independent effectiveness review",
    ],
    glossary: [
      {
        term: "Containment",
        definition: "Immediate action to control the affected issue and prevent further impact.",
      },
      {
        term: "Corrective action",
        definition: "Action addressing an identified cause so recurrence is less likely.",
      },
      {
        term: "Effectiveness",
        definition: "Evidence that the implemented control achieves its intended outcome.",
      },
    ],
    summary:
      "Contain, investigate, implement and independently verify. Administrative closure is not evidence of effectiveness.",
    revision:
      "Revisit tomorrow: explain one measurable effectiveness criterion and distinguish it from completion of an action.",
    source: context,
    nodes: [
      {
        id: "finding",
        prompt:
          "Three of twelve receiving records omit a manufacturer-site check. Two affected lots are still stored and one was issued to production. What is the immediate action?",
        evidence: [
          "NCR-14 | 3 incomplete records",
          "Lot L-1, L-2 stored; L-3 issued",
          "Original records preserved",
        ],
        choices: [
          c(
            "scope",
            "Identify affected lots, control unresolved material and investigate with the responsible reviewer.",
            "Appropriate containment; determine scope before disposition.",
            "cause",
          ),
          c(
            "rewrite",
            "Fill in the missing checks from memory and mark complete.",
            "Critical error: fabricated contemporaneous evidence conceals the uncertainty.",
            "recovery",
            0,
            true,
          ),
        ],
      },
      {
        id: "cause",
        prompt:
          "All three operators completed training. The form did not contain a manufacturer-site field. What is the next step?",
        evidence: [
          "Attendance: all 3 operators",
          "Checklist revision 02 lacks site field",
          "Interview: inconsistent interpretation",
        ],
        choices: [
          c(
            "test",
            "Test the form-design and process hypotheses using receipts and interviews.",
            "Correct: investigate control design as well as understanding.",
            "verify",
          ),
          c(
            "blame",
            "Declare operator negligence and close after retraining.",
            "Training may help, but the missing control field and causes remain untested.",
            "verify",
            0,
          ),
        ],
      },
      {
        id: "recovery",
        prompt:
          "The historical records were incorrectly amended. How do you recover evidence integrity?",
        evidence: [
          "Amended record exists",
          "Original record retained in training archive",
          "Affected lot disposition unresolved",
        ],
        choices: [
          c(
            "restore",
            "Retain both versions, record amendment and investigate actual evidence without backdating.",
            "Correct recovery; initial critical error remains recorded.",
            "verify",
          ),
          c(
            "erase",
            "Delete the original record to remove inconsistency.",
            "Critical error: destroys the evidence history.",
            "verify",
            0,
            true,
          ),
        ],
      },
      {
        id: "verify",
        prompt:
          "The new checklist is approved and staff trained. Only one later receipt has been reviewed. The agreed effectiveness sample is ten receipts. What is the decision?",
        evidence: [
          "Action implemented",
          "1 of 10 effectiveness records collected",
          "No independent closure review",
        ],
        choices: [
          c(
            "open",
            "Keep verification open until the planned sample is evaluated and reviewer decides.",
            "Appropriate: action completion and effectiveness are separate.",
            null,
          ),
          c(
            "close",
            "Close the NCR now because the action owner finished training.",
            "Premature closure: the defined effectiveness evidence is missing.",
            null,
            0,
            true,
          ),
        ],
      },
    ],
  },
  {
    id: "document-revision-control",
    faculty: "F06",
    title: "Document control: use the correct approved revision",
    minutes: 20,
    version: "2026-12-08-v1",
    status: "REVIEW_PENDING",
    objectives: [
      "Differentiate approved, draft and superseded procedures.",
      "Determine which revision applied at the time of an operation.",
      "Reconcile point-of-use documents and acknowledgement records.",
    ],
    prerequisite: "Familiarity with SOPs and approval workflows.",
    concept:
      "A procedure is useful only if personnel can identify its applicable, approved revision at the point of use. Changes must be communicated, superseded copies controlled, and historical records retained so an investigation can reconstruct what instruction was applicable.",
    advanced:
      "Distinguish document authoring date, approval date, effective date and withdrawal date. A newer draft is not an approved instruction. If a new revision becomes effective before an older copy is withdrawn, investigate the affected period and records. Preserve the historical revisions and their authorization metadata rather than replacing them.",
    workflow: [
      "Identify approved revision and effective date",
      "Check point-of-use copies",
      "Contain conflicting instructions",
      "Assess affected activities and communicate changes",
      "Preserve evidence and verify implementation",
    ],
    example:
      "Synthetic SOP REC-01 revision 03 becomes effective on 12 November. A printed revision 02 is still displayed on 14 November, while revision 04 is being drafted. A reviewer compares the actual activity date with the controlled register, replaces the obsolete display copy and investigates two affected receipts.",
    mistakes: [
      "Assuming highest revision number is automatically effective.",
      "Deleting superseded versions needed for historical review.",
      "Approving changes retroactively to remove a discrepancy.",
      "Assuming an email proves the revised workflow was followed.",
    ],
    assignment:
      "Prepare a revision-impact assessment covering effective dates, conflicting copies, affected activities, acknowledgement and point-of-use verification. Record responsibilities and retain the old revision.",
    evidenceChecklist: [
      "Approved document register",
      "Revision 02 and revision 03 metadata",
      "Point-of-use inspection evidence",
      "Affected activity records",
      "Communication and acknowledgement",
      "Implementation verification",
    ],
    glossary: [
      {
        term: "Effective date",
        definition: "The date an authorized instruction is designated to apply.",
      },
      {
        term: "Superseded",
        definition:
          "A revision replaced for current use but retained according to document-control policy.",
      },
      {
        term: "Acknowledgement",
        definition:
          "A record that a recipient has received or understood the issued instruction, as defined by the workflow.",
      },
    ],
    summary:
      "Use approved, effective instructions and preserve prior versions for traceable review.",
    revision: "Explain why a new draft and an old approved copy require different controls.",
    source: context,
    nodes: [
      {
        id: "copies",
        prompt:
          "REC-01 revision 03 is effective. The receiving bay has printed revision 02 and an emailed draft revision 04. Which applies?",
        evidence: [
          "Controlled register: 03 approved/effective 12 Nov",
          "Printed 02 superseded",
          "04 draft, not approved",
        ],
        choices: [
          c(
            "approved",
            "Verify revision 03, replace the obsolete copy and investigate affected activities.",
            "Correct: approval and effective date determine current instruction.",
            "impact",
          ),
          c(
            "newest",
            "Use revision 04 because it is newest.",
            "Critical error: a draft is not authorized for operational use.",
            "recover",
            0,
            true,
          ),
        ],
      },
      {
        id: "impact",
        prompt:
          "Two receipts were processed after the effective date with revision 02. How do you assess the impact?",
        evidence: [
          "Receipt R-201 and R-202",
          "Revision 03 adds an identity check",
          "Existing records unchanged",
        ],
        choices: [
          c(
            "review",
            "Review actual records for missing checks; contain unresolved issues and document findings.",
            "Correct. Establish facts rather than assume conformity.",
            "verify",
          ),
          c(
            "sign",
            "Ask staff to sign revision 03 today and declare historic receipts compliant.",
            "Acknowledgement does not prove historical control performance.",
            "verify",
            0,
          ),
        ],
      },
      {
        id: "recover",
        prompt:
          "One receipt was processed under the unapproved draft. What is your recovery action?",
        evidence: ["Receipt R-203", "Draft 04 instruction used", "Approval not granted"],
        choices: [
          c(
            "contain",
            "Preserve the receipt and draft, stop unapproved use and assess affected evidence.",
            "Correct recovery; prior unauthorized-use error remains recorded.",
            "verify",
          ),
          c(
            "backdate",
            "Backdate revision 04 approval.",
            "Critical error: false authorization history.",
            "verify",
            0,
            true,
          ),
        ],
      },
      {
        id: "verify",
        prompt:
          "New controlled copies are displayed. No observation of use has occurred. What is the next step?",
        evidence: ["Revision 03 distributed", "Old copy removed", "No point-of-use follow-up yet"],
        choices: [
          c(
            "observe",
            "Verify staff can retrieve and apply revision 03; record any remaining deficiency.",
            "Correct: check actual implementation.",
            null,
          ),
          c(
            "assume",
            "Close solely on the distribution email.",
            "Incomplete: distribution alone does not show correct application.",
            null,
            0,
          ),
        ],
      },
    ],
  },
  {
    id: "recall-lot-scope",
    faculty: "F13",
    title: "Traceability exercise: contain and reconcile an affected batch",
    minutes: 24,
    version: "2026-12-08-v1",
    status: "REVIEW_PENDING",
    objectives: [
      "Use lot genealogy to identify affected production batches.",
      "Reconcile released, held and returned quantities.",
      "Prepare a documented escalation without making an unauthorized recall or regulatory decision.",
    ],
    prerequisite: "Basic material receiving, production and dispatch records.",
    concept:
      "A traceability exercise links a material lot to production batches and downstream movement. A reliable exercise must account for physical quantity and status, identify gaps, and distinguish controlled training actions from actual decisions about recalls or official notifications.",
    advanced:
      "A lot may feed several batches or be carried forward through rework. Use material issues, rework records and batch distribution rather than product names alone. Account for stock held, dispatched, returned, consumed and documented process loss in consistent units. Record unresolved variance separately. In actual operations follow the authorized incident response and notification procedure.",
    workflow: [
      "Identify originating material lot",
      "Trace production and rework genealogy",
      "Identify stock and distribution destinations",
      "Reconcile quantities and contain exceptions",
      "Escalate and document exercise effectiveness",
    ],
    example:
      "Synthetic lot M-50 was issued to batches B1 and B2; B2 contributed rework to B3. The training scope includes B1, B2 and B3. If B1 produced 100 packs, 70 dispatched and 20 held, ten packs require reconciliation. Actual notification or recall decisions require authorized personnel.",
    mistakes: [
      "Tracing only the first production batch.",
      "Ignoring rework and downstream movement.",
      "Treating returned goods as automatically available.",
      "Declaring a real recall complete based on a simulated exercise.",
    ],
    assignment:
      "Create a traceability worksheet for M-50, including batch relationships, destinations, quantities, current status, unresolved gaps and escalation. Document the simulated decision and time taken; do not contact real customers.",
    evidenceChecklist: [
      "Material issue records",
      "Batch production records",
      "Rework genealogy",
      "Dispatch and destination records",
      "Held/returned stock records",
      "Variance and authorized escalation",
    ],
    glossary: [
      {
        term: "Genealogy",
        definition:
          "Recorded relationships between input lots, production batches and derived outputs.",
      },
      {
        term: "Rework",
        definition:
          "Material returned to a subsequent production process under controlled conditions.",
      },
      {
        term: "Scope",
        definition: "Affected lots, products, locations and activities identified by evidence.",
      },
    ],
    summary:
      "Follow all supported lot relationships, reconcile quantities and retain unresolved exceptions.",
    revision:
      "Draw a three-batch genealogy and calculate the outstanding quantity from a dispatch and hold record.",
    source: context,
    nodes: [
      {
        id: "genealogy",
        prompt:
          "M-50 was issued to B1 and B2. B2 contributed recorded rework to B3. Which batches belong in the initial investigation?",
        evidence: ["M-50 → B1", "M-50 → B2", "B2 rework → B3"],
        choices: [
          c(
            "all",
            "Include B1, B2 and B3; confirm genealogy and affected scope.",
            "Correct: include the supported downstream rework relationship.",
            "balance",
          ),
          c(
            "first",
            "Investigate only B1 because it was produced first.",
            "Critical error: excludes other recorded affected relationships.",
            "recover",
            0,
            true,
          ),
        ],
      },
      {
        id: "balance",
        prompt: "B1 produced 100 packs; 70 dispatched, 20 held. What remains unexplained?",
        evidence: ["Produced 100", "Dispatched 70", "Held 20"],
        choices: [
          c(
            "ten",
            "10 packs require reconciliation.",
            "Correct: account for all disposition categories.",
            "escalate",
          ),
          c(
            "thirty",
            "30 missing, because held packs are not stock.",
            "Held goods remain accounted for; the variance is overstated.",
            "escalate",
            0,
          ),
        ],
      },
      {
        id: "recover",
        prompt: "A review finds B2 and B3 were omitted. What is the corrective response?",
        evidence: [
          "B2 and B3 linked in original records",
          "Earlier scope excluded them",
          "Exercise still open",
        ],
        choices: [
          c(
            "expand",
            "Expand scope, trace additional quantities and document the prior omission.",
            "Correct recovery; retain the critical initial error.",
            "escalate",
          ),
          c(
            "ignore",
            "Exclude both because an earlier report was issued.",
            "Critical error: preserve the report and correct the evidence-based scope.",
            "escalate",
            0,
            true,
          ),
        ],
      },
      {
        id: "escalate",
        prompt:
          "A distribution destination remains unverified and ten packs are unexplained. How should the exercise end?",
        evidence: [
          "Unresolved destination",
          "10 unexplained packs",
          "No authorized final incident decision",
        ],
        choices: [
          c(
            "pending",
            "Record unresolved gaps, preserve containment and escalate to the responsible decision-maker.",
            "Correct: the exercise has not demonstrated complete reconciliation.",
            null,
          ),
          c(
            "complete",
            "Declare traceability 100% complete and simulate an official recall closure.",
            "Critical error: invents a verified result and an unauthorized decision.",
            null,
            0,
            true,
          ),
        ],
      },
    ],
  },
];
