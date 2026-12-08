export type Scenario = {
  id: string;
  title: string;
  situation: string;
  choices: string[];
  answer: number;
  feedback: string;
  scheme?: string;
};
export const scenarios: Scenario[] = [
  {
    id: "governance",
    title: "Management responsibility",
    situation:
      "The Halal Executive finds a recurring undocumented ingredient change. Production requests immediate approval to avoid delay.",
    choices: [
      "Accept the change because the supplier is familiar",
      "Stop the change pending documented review and authorized approval",
      "Record it only after the next internal audit",
    ],
    answer: 1,
    feedback:
      "Change control requires evidence and an authorized decision before the changed material is used.",
  },
  {
    id: "supplier",
    title: "Supplier and material identity",
    situation:
      "A supplier sends a valid certificate but the manufacturer or ingredient on the delivery note differs from the certificate scope.",
    choices: [
      "Release the material because the certificate is current",
      "Use the material if the supplier gives verbal assurance",
      "Hold and reconcile manufacturer, material and certificate scope before release",
    ],
    answer: 2,
    feedback: "Certificate validity alone is insufficient; source, item and scope must match.",
  },
  {
    id: "risk",
    title: "Halal control point",
    situation: "An equipment change creates a previously unassessed risk of cross-contact.",
    choices: [
      "Review the process flow and risk controls before using the equipment",
      "Treat the old risk plan as sufficient",
      "Ignore the change because the product formulation is unchanged",
    ],
    answer: 0,
    feedback: "Review the risk assessment and verify the control before implementing the change.",
  },
  {
    id: "audit",
    title: "Independent internal audit",
    situation:
      "An auditor has been assigned to verify a procedure they personally perform every day.",
    choices: [
      "Proceed with no change",
      "Assign a competent independent reviewer and document the assignment",
      "Cancel the audit",
    ],
    answer: 1,
    feedback:
      "Independence strengthens the validity of audit findings; assign competent personnel who can assess the control objectively.",
  },
  {
    id: "traceability",
    title: "Mock recall",
    situation:
      "A suspect ingredient lot is linked to several production batches, but one dispatch record is missing.",
    choices: [
      "Declare the recall complete based on the known batches",
      "Delete the incomplete transaction",
      "Reconcile all input, output, stock and dispatch quantities and investigate the gap",
    ],
    answer: 2,
    feedback:
      "Traceability requires reconciliation and investigation of missing records; do not assume completeness.",
  },
  {
    id: "capa",
    title: "Corrective action effectiveness",
    situation:
      "An NCR is closed after a new SOP is written, but no implementation evidence is available.",
    choices: [
      "Keep it closed because the document exists",
      "Reopen or retain the NCR until implementation and effectiveness are verified",
      "Change the finding to an observation",
    ],
    answer: 1,
    feedback:
      "A document alone does not prove implementation; verify correction, cause and effectiveness.",
  },
  {
    id: "training",
    title: "Training competency",
    situation:
      "A worker attends Halal awareness training but cannot explain the action to take for a suspect material.",
    choices: [
      "Record attendance only as evidence of competency",
      "Remove the worker from all duties permanently",
      "Provide targeted retraining and reassess understanding",
    ],
    answer: 2,
    feedback: "Competency requires demonstrated understanding, not attendance alone.",
  },
  {
    id: "submission",
    title: "Application consistency",
    situation:
      "The product name in the application worksheet does not match the packaging or product master list.",
    choices: [
      "Reconcile the declared product scope, label and evidence before manual submission",
      "Submit immediately and correct later",
      "Use a generic name for every product",
    ],
    answer: 0,
    feedback: "Maintain consistency across application information, product registers and labels.",
  },
  {
    id: "food",
    scheme: "food",
    title: "Food ingredient change",
    situation: "A new processing aid is absent from the ingredient master list.",
    choices: [
      "Ignore it if not in the final product",
      "Review its source, processing use and supporting evidence before approval",
      "Use it if the supplier promises it is safe",
    ],
    answer: 1,
    feedback: "Processing aids should be included in the material review when applicable.",
  },
  {
    id: "premises",
    scheme: "premises",
    title: "Kitchen cross-contact",
    situation: "A new menu uses utensils whose previous use cannot be established.",
    choices: [
      "Segregate the utensils and establish appropriate control before use",
      "Rinse quickly and use them",
      "Remove the menu label only",
    ],
    answer: 0,
    feedback:
      "Resolve equipment provenance and applicable cleaning or segregation controls before use.",
  },
  {
    id: "goods",
    scheme: "goods",
    title: "Consumer goods provenance",
    situation: "A component manufacturer changes a potentially animal-derived ingredient.",
    choices: [
      "Approve because the finished product looks identical",
      "Record only the new price",
      "Verify the ingredient source, supporting evidence and process change",
    ],
    answer: 2,
    feedback: "Consumer goods assurance includes review of relevant material origin and changes.",
  },
  {
    id: "cosmetics",
    scheme: "cosmetics",
    title: "Cosmetic formulation",
    situation: "A fragrance replacement is proposed without composition or source documentation.",
    choices: [
      "Hold the change and obtain adequate formulation and provenance evidence",
      "Approve because the scent is the same",
      "Only change marketing copy",
    ],
    answer: 0,
    feedback:
      "Formulation and material provenance must be reviewed before a change is implemented.",
  },
  {
    id: "pharma",
    scheme: "pharma",
    title: "Pharmaceutical excipient",
    situation: "A capsule shell supplier changes the source of gelatin.",
    choices: [
      "Release all lots if the label is unchanged",
      "Assess regulatory change control and Halal evidence before release",
      "Use only the purchase order as proof",
    ],
    answer: 1,
    feedback:
      "Review material origin, applicable regulatory change control and Halal assurance evidence.",
  },
  {
    id: "medical",
    scheme: "medical",
    title: "Device material change",
    situation:
      "A device supplier proposes a new animal-derived material with incomplete supporting records.",
    choices: [
      "Accept based on device performance alone",
      "Remove the material from the documentation",
      "Review material source, applicable product registration and change-control evidence",
    ],
    answer: 2,
    feedback:
      "Technical performance does not replace material provenance or applicable regulatory review.",
  },
  {
    id: "logistics",
    scheme: "logistics",
    title: "Warehouse segregation",
    situation:
      "An inbound pallet is directed into a certified storage zone before its shipment identity and status are checked.",
    choices: [
      "Hold at the designated receiving area and verify records before allocating the zone",
      "Place it in the first available bin",
      "Adjust the warehouse records afterwards",
    ],
    answer: 0,
    feedback:
      "Verify shipment identity and status, then apply the appropriate physical and system controls.",
  },
  {
    id: "slaughter",
    scheme: "slaughter",
    title: "Slaughter records",
    situation:
      "The daily records cannot reconcile the inspected animals, personnel assignment and released lots.",
    choices: [
      "Estimate the missing entries",
      "Hold affected lots and investigate records with the authorized personnel",
      "Release everything based on yesterday's records",
    ],
    answer: 1,
    feedback:
      "Accurate contemporaneous records and authorized review are essential for the affected scope.",
  },
  {
    id: "oem",
    scheme: "oem",
    title: "OEM customer-supplied materials",
    situation: "A brand owner delivers an unapproved input for urgent production.",
    choices: [
      "Use it because the customer owns it",
      "Record it after production",
      "Quarantine it and review the customer agreement and evidence before authorization",
    ],
    answer: 2,
    feedback:
      "Customer ownership does not remove the manufacturer's material-control responsibility.",
  },
];
export function applicableScenarios(scheme: string) {
  return scenarios.filter((s) => !s.scheme || s.scheme === scheme);
}
export function validateAnswers(value: unknown): Record<string, number> {
  if (value === undefined) return {};
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw Error("Invalid training answers");
  const out: Record<string, number> = {};
  for (const [id, answer] of Object.entries(value)) {
    const s = scenarios.find((x) => x.id === id);
    if (!s || !Number.isInteger(answer) || Number(answer) < 0 || Number(answer) >= s.choices.length)
      throw Error("Invalid training answer");
    out[id] = Number(answer);
  }
  return out;
}
export function trainingResult(scheme: string, answers: Record<string, number>) {
  const ss = applicableScenarios(scheme);
  const answered = ss.filter((s) => answers[s.id] !== undefined).length;
  const correct = ss.filter((s) => answers[s.id] === s.answer).length;
  return {
    answered,
    correct,
    total: ss.length,
    score: ss.length ? Math.round((correct * 100) / ss.length) : 0,
  };
}
