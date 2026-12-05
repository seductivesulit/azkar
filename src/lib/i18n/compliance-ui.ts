import { translate, type Locale } from "@/lib/i18n";

/**
 * Client-side presentation rules for the readiness recommendations. The API
 * payload keeps the canonical French strings; the interface renders the
 * localized description plus the call-to-action label.
 */
const RECOMMENDATION_UI: Record<string, { cta: string; pillar: string }> = {
  "cert-none": { cta: "View certificates", pillar: "Certificates" },
  "has-manual-missing": { cta: "Open the manual", pillar: "Halal management system" },
  "has-policy-missing": { cta: "Open the policy", pillar: "Halal management system" },
  "audit-missing": { cta: "Schedule the audit", pillar: "Audits" },
  "ncr-blocking": { cta: "Open NCRs", pillar: "Audits" },
};

const PILLAR_LABELS: Record<string, string> = {
  certificates: "Certificates",
  documents: "Documents",
  audits: "Audits",
  suppliers: "Suppliers",
  rawMaterials: "Raw materials",
  traceability: "Traceability",
  has: "Halal management system",
  personnel: "Personnel",
};

export function recommendationCta(id: string, locale: Locale): string {
  const cta = RECOMMENDATION_UI[id]?.cta;
  return cta ? translate(cta, locale) : "View";
}

export function recommendationPillarLabel(pilier: string, locale: Locale): string {
  const label = RECOMMENDATION_UI[pilier]?.pillar ?? PILLAR_LABELS[pilier] ?? pilier;
  return translate(label, locale);
}
