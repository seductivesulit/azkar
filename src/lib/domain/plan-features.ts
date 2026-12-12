// AZKAR access policy.

export type PlanKey = "STARTER" | "PROFESSIONAL" | "ENTERPRISE";

export interface PlanFeature {
  feature: string;
  requiredPlan: PlanKey;
  includedIn: PlanKey[];
  messages: { fr: string | null; en: string | null; ms: string | null };
}

export const PLAN_FEATURES: readonly PlanFeature[] = [
  {
    feature: "certificates",
    requiredPlan: "STARTER",
    includedIn: ["STARTER", "PROFESSIONAL", "ENTERPRISE"],
    messages: { fr: null, en: null, ms: null },
  },
  {
    feature: "documents",
    requiredPlan: "STARTER",
    includedIn: ["STARTER", "PROFESSIONAL", "ENTERPRISE"],
    messages: { fr: null, en: null, ms: null },
  },
  {
    feature: "suppliers",
    requiredPlan: "STARTER",
    includedIn: ["STARTER", "PROFESSIONAL", "ENTERPRISE"],
    messages: { fr: null, en: null, ms: null },
  },
  {
    feature: "basicAudit",
    requiredPlan: "STARTER",
    includedIn: ["STARTER", "PROFESSIONAL", "ENTERPRISE"],
    messages: { fr: null, en: null, ms: null },
  },
  {
    feature: "advancedAudit",
    requiredPlan: "PROFESSIONAL",
    includedIn: ["PROFESSIONAL", "ENTERPRISE"],
    messages: {
      fr: "Les checklists JAKIM et rapports d'audit nécessitent le plan Professional",
      en: "JAKIM checklists and audit reports require the Professional plan",
      ms: "Senarai semak JAKIM dan laporan audit memerlukan pelan Professional",
    },
  },
  {
    feature: "ncrEscalation",
    requiredPlan: "PROFESSIONAL",
    includedIn: ["PROFESSIONAL", "ENTERPRISE"],
    messages: { fr: null, en: null, ms: null },
  },
  {
    feature: "rawMaterials",
    requiredPlan: "PROFESSIONAL",
    includedIn: ["STARTER", "PROFESSIONAL", "ENTERPRISE"],
    messages: {
      fr: "La gestion des matières premières nécessite le plan Professional",
      en: "Raw materials management requires the Professional plan",
      ms: "Pengurusan bahan mentah memerlukan pelan Professional",
    },
  },
  {
    feature: "stockManagement",
    requiredPlan: "PROFESSIONAL",
    includedIn: ["PROFESSIONAL", "ENTERPRISE"],
    messages: {
      fr: "La gestion des mouvements de stock nécessite le plan Professional",
      en: "Stock movement management requires the Professional plan",
      ms: "Pengurusan pergerakan stok memerlukan pelan Professional",
    },
  },
  {
    feature: "products",
    requiredPlan: "PROFESSIONAL",
    includedIn: ["STARTER", "PROFESSIONAL", "ENTERPRISE"],
    messages: {
      fr: "La gestion des produits et du BOM nécessite le plan Professional",
      en: "Product and BOM management requires the Professional plan",
      ms: "Pengurusan produk dan BOM memerlukan pelan Professional",
    },
  },
  {
    feature: "traceability",
    requiredPlan: "PROFESSIONAL",
    includedIn: ["STARTER", "PROFESSIONAL", "ENTERPRISE"],
    messages: {
      fr: "La traçabilité complète nécessite le plan Professional",
      en: "Full traceability requires the Professional plan",
      ms: "Kebolehkesanan penuh memerlukan pelan Professional",
    },
  },
  {
    feature: "advancedTraceability",
    requiredPlan: "PROFESSIONAL",
    includedIn: ["PROFESSIONAL", "ENTERPRISE"],
    messages: {
      fr: "Le mock recall et les rapports de traçabilité nécessitent le plan Professional",
      en: "Mock recall and traceability reports require the Professional plan",
      ms: "Mock recall dan laporan kebolehkesanan memerlukan pelan Professional",
    },
  },
  {
    feature: "halalPolicy",
    requiredPlan: "STARTER",
    includedIn: ["STARTER", "PROFESSIONAL", "ENTERPRISE"],
    messages: { fr: null, en: null, ms: null },
  },
  {
    feature: "hasSystem",
    requiredPlan: "PROFESSIONAL",
    includedIn: ["PROFESSIONAL", "ENTERPRISE"],
    messages: {
      fr: "Le système HAS (manuel, JKHD, HCP, sertu) nécessite le plan Professional",
      en: "The HAS system (manual, JKHD, HCP, sertu) requires the Professional plan",
      ms: "Sistem HAS (manual, JKHD, HCP, sertu) memerlukan pelan Professional",
    },
  },
  {
    feature: "personnel",
    requiredPlan: "PROFESSIONAL",
    includedIn: ["STARTER", "PROFESSIONAL", "ENTERPRISE"],
    messages: {
      fr: "La gestion du personnel nécessite le plan Professional",
      en: "Personnel management requires the Professional plan",
      ms: "Pengurusan kakitangan memerlukan pelan Professional",
    },
  },
  {
    feature: "basicDashboard",
    requiredPlan: "STARTER",
    includedIn: ["STARTER", "PROFESSIONAL", "ENTERPRISE"],
    messages: { fr: null, en: null, ms: null },
  },
  {
    feature: "advancedDashboard",
    requiredPlan: "PROFESSIONAL",
    includedIn: ["PROFESSIONAL", "ENTERPRISE"],
    messages: { fr: null, en: null, ms: null },
  },
  {
    feature: "complianceExport",
    requiredPlan: "PROFESSIONAL",
    includedIn: ["PROFESSIONAL", "ENTERPRISE"],
    messages: {
      fr: "L'export des rapports de conformité nécessite le plan Professional",
      en: "Compliance report export requires the Professional plan",
      ms: "Eksport laporan pematuhan memerlukan pelan Professional",
    },
  },
  {
    feature: "pdfExport",
    requiredPlan: "PROFESSIONAL",
    includedIn: ["PROFESSIONAL", "ENTERPRISE"],
    messages: {
      fr: "L'export PDF JAKIM-Ready nécessite le plan Professional",
      en: "JAKIM-Ready PDF export requires the Professional plan",
      ms: "Eksport PDF JAKIM-Ready memerlukan pelan Professional",
    },
  },
  {
    feature: "aiReport",
    requiredPlan: "PROFESSIONAL",
    includedIn: ["PROFESSIONAL", "ENTERPRISE"],
    messages: {
      fr: "Le rapport AI de préparation d'audit nécessite le plan Professional",
      en: "AI Audit Readiness Report requires the Professional plan",
      ms: "Laporan AI Audit Readiness memerlukan pelan Professional",
    },
  },
  {
    feature: "multiSite",
    requiredPlan: "ENTERPRISE",
    includedIn: ["ENTERPRISE"],
    messages: {
      fr: "La gestion multi-site nécessite le plan Enterprise",
      en: "Multi-site management requires the Enterprise plan",
      ms: "Pengurusan pelbagai tapak memerlukan pelan Enterprise",
    },
  },
  {
    feature: "policyInheritance",
    requiredPlan: "ENTERPRISE",
    includedIn: ["ENTERPRISE"],
    messages: {
      fr: "L'héritage de politique nécessite le plan Enterprise",
      en: "Policy inheritance requires the Enterprise plan",
      ms: "Warisan polisi memerlukan pelan Enterprise",
    },
  },
  {
    feature: "apiAccess",
    requiredPlan: "PROFESSIONAL",
    includedIn: ["ENTERPRISE"],
    messages: { fr: null, en: null, ms: null },
  },
  {
    feature: "openApi",
    requiredPlan: "ENTERPRISE",
    includedIn: ["ENTERPRISE"],
    messages: {
      fr: "L'accès API OpenAPI nécessite le plan Enterprise",
      en: "OpenAPI access requires the Enterprise plan",
      ms: "Akses OpenAPI memerlukan pelan Enterprise",
    },
  },
  {
    feature: "whiteLabel",
    requiredPlan: "ENTERPRISE",
    includedIn: ["ENTERPRISE"],
    messages: {
      fr: "Le marquage blanc nécessite le plan Enterprise",
      en: "White-label requires the Enterprise plan",
      ms: "White-label memerlukan pelan Enterprise",
    },
  },
];

const PLAN_ORDER: Record<PlanKey, number> = { STARTER: 0, PROFESSIONAL: 1, ENTERPRISE: 2 };

export function isFeatureIncluded(feature: string, plan: PlanKey): boolean {
  const requirement = PLAN_FEATURES.find((entry) => entry.feature === feature);
  if (!requirement) return true;
  return PLAN_ORDER[plan] >= PLAN_ORDER[requirement.requiredPlan];
}

export function requiredPlanFor(feature: string): PlanKey | null {
  return PLAN_FEATURES.find((entry) => entry.feature === feature)?.requiredPlan ?? null;
}
