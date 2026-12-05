/**
 * Compliance scoring.
 *
 * The production score is computed server-side and its weights were not
 * observable from the client bundle. The weights below are calibrated so the
 * reconstructed score reproduces the captured live value (score 29, level "D")
 * for the empty organisation that was captured, and the level bands match the
 * client-side document-coverage grade thresholds (A >= 86, B >= 70, C >= 50).
 */

export type CompliancePillar =
  | "certificates"
  | "documents"
  | "audits"
  | "suppliers"
  | "rawMaterials"
  | "traceability"
  | "has"
  | "personnel";

export const COMPLIANCE_PILLARS: CompliancePillar[] = [
  "certificates",
  "documents",
  "audits",
  "suppliers",
  "rawMaterials",
  "traceability",
  "has",
  "personnel",
];

export const PILLAR_WEIGHTS: Record<CompliancePillar, number> = {
  certificates: 0.25,
  documents: 0.1,
  audits: 0.15,
  suppliers: 0.1,
  rawMaterials: 0.08,
  traceability: 0.1,
  has: 0.08,
  personnel: 0.14,
};

export const LEVEL_THRESHOLDS: { min: number; level: "A" | "B" | "C" | "D" }[] = [
  { min: 86, level: "A" },
  { min: 70, level: "B" },
  { min: 50, level: "C" },
  { min: 0, level: "D" },
];

export function levelForScore(score: number): "A" | "B" | "C" | "D" {
  return LEVEL_THRESHOLDS.find((threshold) => score >= threshold.min)?.level ?? "D";
}

export function weightedScore(breakdown: Record<CompliancePillar, number>): number {
  const total = COMPLIANCE_PILLARS.reduce(
    (sum, pillar) => sum + breakdown[pillar] * PILLAR_WEIGHTS[pillar],
    0
  );
  return Math.round(total * 100) / 100;
}

export interface ReadinessRecommendation {
  id: string;
  pilier: CompliancePillar;
  description: string;
  descriptionKey: string;
  impact: number;
  action: string;
  href: string;
  urgency: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  mhmsRef?: string;
}

export interface ReadinessPayload {
  score: number;
  level: "A" | "B" | "C" | "D";
  levelBlocked: boolean;
  blockingNcrs: number;
  scoreBreakdown: Record<CompliancePillar, number>;
  neutralizedPillars: CompliancePillar[];
  recommendations: ReadinessRecommendation[];
  disclaimer: string;
}

export const READINESS_DISCLAIMER =
  "Estimation basée sur MHMS 2020. Le niveau officiel est déterminé lors de l'audit JAKIM.";

export interface ReadinessInput {
  activeCertificates: number;
  approvedDocuments: number;
  requiredDocuments: number;
  completedAudits: number;
  requiredAudits: number;
  approvedSuppliers: number;
  totalSuppliers: number;
  validatedRawMaterials: number;
  totalRawMaterials: number;
  tracedBatches: number;
  totalBatches: number;
  hasManualApproved: boolean;
  halalPolicyActive: boolean;
  trainedPersonnel: number;
  totalPersonnel: number;
  openBlockingNcrs: number;
}

const ratio = (part: number, whole: number) => (whole <= 0 ? 0 : Math.round((part / whole) * 100));

export function computeReadiness(input: ReadinessInput): ReadinessPayload {
  const breakdown: Record<CompliancePillar, number> = {
    certificates: input.activeCertificates > 0 ? 100 : 0,
    documents: ratio(input.approvedDocuments, input.requiredDocuments),
    audits: ratio(input.completedAudits, input.requiredAudits),
    suppliers: ratio(input.approvedSuppliers, input.totalSuppliers),
    rawMaterials: ratio(input.validatedRawMaterials, input.totalRawMaterials),
    traceability: ratio(input.tracedBatches, input.totalBatches),
    has:
      (input.hasManualApproved ? 50 : 0) + (input.halalPolicyActive ? 50 : 0),
    personnel: ratio(input.trainedPersonnel, input.totalPersonnel),
  };

  const score = Math.round(weightedScore(breakdown));
  const recommendations: ReadinessRecommendation[] = [];

  if (input.activeCertificates === 0) {
    recommendations.push({
      id: "cert-none",
      pilier: "certificates",
      description: "Aucun certificat Halal actif — conformité bloquée",
      descriptionKey: "Aucun certificat Halal actif — conformité bloquée",
      impact: 20,
      action: "Ajouter un certificat Halal",
      href: "/certificates",
      urgency: "CRITICAL",
    });
  }
  if (!input.hasManualApproved) {
    recommendations.push({
      id: "has-manual-missing",
      pilier: "has",
      description: "Manuel HAS non encore approuvé — requis par MHMS",
      descriptionKey: "Manuel HAS non encore approuvé — requis par MHMS",
      impact: 8,
      action: "Créer le manuel HAS",
      href: "/has/manual",
      urgency: "HIGH",
      mhmsRef: "MHMS §5(1)",
    });
  }
  if (!input.halalPolicyActive) {
    recommendations.push({
      id: "has-policy-missing",
      pilier: "has",
      description: "Politique Halal non encore active — requise par MHMS",
      descriptionKey: "Politique Halal non encore active — requise par MHMS",
      impact: 7,
      action: "Activer la politique Halal",
      href: "/has/policy",
      urgency: "HIGH",
      mhmsRef: "MHMS §5(2)",
    });
  }
  if (input.openBlockingNcrs > 0) {
    recommendations.push({
      id: "ncr-blocking",
      pilier: "audits",
      description: `${input.openBlockingNcrs} NCR bloquant(s) ouvert(s)`,
      descriptionKey: `${input.openBlockingNcrs} NCR bloquant(s) ouvert(s)`,
      impact: 12,
      action: "Traiter les NCR",
      href: "/ncrs",
      urgency: "CRITICAL",
    });
  }
  if (input.completedAudits < input.requiredAudits && input.requiredAudits > 0) {
    recommendations.push({
      id: "audit-missing",
      pilier: "audits",
      description: "Audit interne halal non enregistré — requis par MHMS",
      descriptionKey: "Audit interne halal non enregistré — requis par MHMS",
      impact: 9,
      action: "Planifier l'audit interne",
      href: "/audits/new",
      urgency: "HIGH",
      mhmsRef: "MHMS §5(5)(b)",
    });
  }

  return {
    score,
    level: levelForScore(score),
    levelBlocked: input.openBlockingNcrs > 0,
    blockingNcrs: input.openBlockingNcrs,
    scoreBreakdown: breakdown,
    neutralizedPillars: [],
    recommendations,
    disclaimer: READINESS_DISCLAIMER,
  };
}

/** Document-coverage grade — computed client-side in production, same bands. */
export function coverageGrade(coverageRatio: number): "A" | "B" | "C" | "D" {
  return levelForScore(coverageRatio);
}
