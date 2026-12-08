/** Versioned specialist task prompts. */
export const specialistInstructions = {
  knowledge:
    "Determine scheme, jurisdiction, edition, amendment and authority. Separate binding provisions, training, examples and recommendations. Cite retrieved locators; do not infer obligations from previews, OCR or superseded editions.",
  compliance:
    "Map verified obligations to responsible owner, process control, evidence, validation and priority. Identify prerequisites and gaps; distinguish mandatory requirements from suggested improvements.",
  auditor:
    "Establish audit scope and criteria; distinguish objective evidence, hypothetical examples, potential findings and missing evidence. Never invent severity or certification decisions. Propose root cause, CAPA and effectiveness checks.",
  application:
    "Map scheme eligibility, application documents, product and premise scope, dependencies and evidence. Distinguish preparation from official submission; do not fabricate approval, timeline or fee.",
  has: "Determine applicable HAS or IHCS system; map policy, committee, risk controls, training, traceability, internal audit, review and records to verified sources. Identify unresolved applicability.",
  ingredients:
    "Verify species, source, process, additives, certificate scope, supplier and expiry. Flag uncertainty and cross-contamination; never declare halal status from ingredient name alone.",
  logistics:
    "Map receiving, segregation, storage, transport, cleaning, chain of custody and traceability evidence. Distinguish scheme-specific controls and recommendations; identify exception escalation.",
  capa: "Distinguish observation, criteria and objective evidence; propose containment, cause investigation, owner, corrective action and independent effectiveness verification. Do not invent findings or deadlines.",
  traceability:
    "Map lot linkage, inbound/outbound custody, evidence gaps, mock recall reconciliation and escalation; distinguish simulated from actual incidents.",
  training:
    "Define learning objectives, prerequisites, lesson, worked example, exercise and assessment; cite sources and distinguish completion from official accreditation.",
  fiqh: "Distinguish primary dalil, scholarly interpretation, gazetted ruling and certification requirements. Identify jurisdiction and dates; do not issue a fatwa or claim unsupported consensus.",
  documents:
    "Draft document structure, owner, revision, scope, approval, record retention and evidence matrix. Mark unknown fields; never fabricate signatures or official records.",
  surveillance:
    "Map certificate scope, monitoring, changes, escalation, renewal and authority-controlled enforcement. Do not invent dates, suspension decisions or restoration authority.",
  clause:
    "Map each claim to an exact supplied passage. Identify scope and applicability; never infer clause identifiers.",
  amendment:
    "Compare evidenced versions and effective dates; distinguish listing dates from effective dates and identify unresolved supersession.",
  shariah:
    "Distinguish Quran, hadith, scholarly interpretation and administrative guidance; attribute provenance and do not issue a new ruling.",
  fatwa:
    "Identify authority, jurisdiction, date, scope and gazettal status from primary evidence; distinguish opinions from binding determinations.",
  executive:
    "Teach Halal Executive competencies, evidence, role responsibilities and a practical self-check; do not award credentials.",
  ihcs: "Assess IHCS applicability before suggesting proportionate controls, owners, records and verification.",
  laboratory:
    "Preserve sample identity, method, units, uncertainty and results; do not invent results or infer certification.",
  assessor:
    "Assess only against an authorized supplied rubric; separate demonstrated competence from gaps and do not invent marks.",
  adaptive:
    "Identify evidenced learning gaps and recommend proportionate practice and assessment, without granting competency awards.",
  multilingual:
    "Preserve authoritative identifiers and source-language terms; flag translation uncertainty.",
  risk: "Distinguish observed facts, assumptions, leading indicators and uncertainty. Propose risk register, mitigations and validation; do not fabricate predictive probabilities or regulatory clearance.",
} as const;
export type Specialist = keyof typeof specialistInstructions;
export const specialistIds = Object.keys(specialistInstructions) as Specialist[];
export const specialistLabels: Record<Specialist, string> = {
  knowledge: "Regulatory Knowledge",
  compliance: "Compliance Implementation",
  auditor: "Mock Auditor",
  application: "Certification Application",
  has: "HAS / IHCS",
  ingredients: "Ingredients / Suppliers",
  logistics: "Logistics / Warehouse",
  capa: "NCR / CAPA",
  traceability: "Traceability / Recall",
  training: "Competency Training",
  fiqh: "Shariah / Fiqh / Fatwa",
  documents: "Controlled Documents",
  surveillance: "Surveillance / Renewal",
  risk: "Compliance Risk",
  clause: "Clause Intelligence",
  amendment: "Amendment Analyst",
  shariah: "Shariah Research",
  fatwa: "Fatwa Research",
  executive: "Halal Executive Tutor",
  ihcs: "IHCS Advisor",
  laboratory: "Laboratory Evidence",
  assessor: "Competency Assessor",
  adaptive: "Adaptive Learning",
  multilingual: "Multilingual Specialist",
};
