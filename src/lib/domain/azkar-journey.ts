import { validateAnswers } from "./azkar-training";
export const schemes = [
  [
    "food",
    "Food and beverage",
    "Makanan dan minuman",
    "MS 1500:2019",
    [
      "Product formulation and ingredient origin",
      "Food premises registration and food-handler records",
      "Production flow, sanitation and cross-contact prevention",
      "Product label and declared SKU reconciliation",
    ],
  ],
  [
    "premises",
    "Food premises",
    "Premis makanan",
    "MS 1500:2019",
    [
      "Premises category, kitchen count and operating shifts",
      "Menu-to-ingredient register and supplier verification",
      "Kitchen layout, hygiene and dedicated utensils",
      "Food-handler competency and applicable health records",
    ],
  ],
  [
    "goods",
    "Consumer goods",
    "Barang gunaan",
    "MS 2738:2023",
    [
      "Product eligibility and intended use",
      "Animal-derived components and processing aids",
      "Manufacturing segregation and cleaning controls",
      "Product label and composition declarations",
    ],
  ],
  [
    "cosmetics",
    "Cosmetics and personal care",
    "Kosmetik dan penjagaan diri",
    "MS 2634:2019",
    [
      "Product notification and applicable regulatory evidence",
      "Ingredient origin, fragrance and processing aids",
      "Cosmetic GMP and cleaning validation",
      "Product formula and packaging declaration",
    ],
  ],
  [
    "pharma",
    "Pharmaceutical",
    "Farmaseutikal",
    "MS 2424:2019",
    [
      "Product registration and manufacturer licence",
      "Excipient, capsule and active ingredient provenance",
      "GMP records and contamination controls",
      "Batch release and change-control evidence",
    ],
  ],
  [
    "medical",
    "Medical devices",
    "Peranti perubatan",
    "MS 2636:2019",
    [
      "Device registration or applicable exemption",
      "Establishment licence and product scope",
      "Materials of animal origin and processing aids",
      "Manufacturing, sterilization and traceability records",
    ],
  ],
  [
    "logistics",
    "Logistics",
    "Logistik",
    "MS 2400-1/2/3:2019",
    [
      "Transport, warehousing or retail service scope",
      "Vehicles, routes, seals and previous-load controls",
      "Warehouse zoning, physical segregation and WMS records",
      "Third-party contracts, cross-docking and chain of custody",
    ],
  ],
  [
    "slaughter",
    "Slaughterhouse",
    "Rumah sembelihan",
    "Applicable slaughterhouse requirements / MS 1500:2019",
    [
      "Veterinary approval and animal-source eligibility",
      "Slaughterer and inspector qualifications and shift roster",
      "Slaughter process, equipment and monitoring records",
      "Daily slaughter, segregation and traceability records",
    ],
  ],
  [
    "oem",
    "Contract manufacturing / OEM",
    "Pengilangan kontrak / OEM",
    "Applicable product standard and OEM requirements",
    [
      "Written customer agreements and certified scope",
      "Customer-supplied material verification",
      "Customer, formulation and product master registers",
      "Change control and separate client application responsibilities",
    ],
  ],
].map(([id, name, msName, standard, topics]) => ({
  id: id as string,
  name: name as string,
  msName: msName as string,
  standard: standard as string,
  topics: topics as string[],
}));
export const commonTopics = [
  [
    "business",
    "Business eligibility",
    "Company registration, operating history, premises licences and scope",
  ],
  [
    "governance",
    "Halal governance",
    "Applicable HAS/IHCS, policy, appointments, responsibility and review",
  ],
  [
    "materials",
    "Raw materials and suppliers",
    "Ingredient master list, supplier approvals and certificate scope",
  ],
  [
    "process",
    "Process and risk control",
    "Process flow, risk analysis, HCP, sanitation and segregation",
  ],
  ["premises", "Premises and equipment", "Layout, equipment, maintenance and pest control"],
  ["product", "Products and labels", "SKU or service list, declarations and packaging"],
  [
    "records",
    "Evidence and traceability",
    "Record control, batch reconciliation, recall and corrective action",
  ],
  ["training", "Competency and audit", "Training, internal audit, findings and corrective actions"],
].map(([id, title, evidence]) => ({ id, title, evidence }));
export const milestones = [
  ["assessment", "Readiness assessment"],
  ["documents", "Documentation preparation"],
  ["training", "Training and competency"],
  ["preaudit", "Mock audit / document review"],
  ["capa", "Corrective action and reassessment"],
  ["myehalal", "MYeHALAL submission"],
  ["authority", "Authority submission / document review"],
  ["audit", "Authority audit"],
  ["decision", "Certification outcome"],
] as const;
export type MilestoneKey = (typeof milestones)[number][0];
export type Milestone = {
  status: "not-started" | "in-progress" | "completed" | "not-applicable";
  date: string;
  reference: string;
  notes: string;
};
export type Journey = {
  picName: string;
  picEmail: string;
  industrySize: string;
  businessType: string;
  applicationType: string;
  logisticsScope: string;
  language: "en" | "ms";
  reviewDueDate: string;
  estimatedCost: string;
  costBasis: string;
  trainingAnswers: Record<string, number>;
  milestones: Partial<Record<MilestoneKey, Milestone>>;
};
export function blankJourney(): Journey {
  return {
    picName: "",
    picEmail: "",
    industrySize: "",
    businessType: "",
    applicationType: "New application",
    logisticsScope: "",
    language: "en",
    reviewDueDate: "",
    estimatedCost: "",
    costBasis: "",
    trainingAnswers: {},
    milestones: {},
  };
}
export function validateJourney(input: unknown): Journey {
  if (input === undefined) return blankJourney();
  if (!input || typeof input !== "object" || Array.isArray(input)) throw Error("Invalid journey");
  const v = input as Record<string, unknown>,
    out = blankJourney();
  for (const k of [
    "picName",
    "picEmail",
    "industrySize",
    "businessType",
    "applicationType",
    "logisticsScope",
  ] as const) {
    if (typeof v[k] !== "string" || (v[k] as string).length > 500) throw Error("Invalid " + k);
    out[k] = String(v[k]).trim();
  }
  if (out.picEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.picEmail))
    throw Error("Invalid PIC email");
  for (const k of ["reviewDueDate", "estimatedCost", "costBasis"] as const) {
    if (v[k] !== undefined) {
      if (typeof v[k] !== "string" || (v[k] as string).length > 500) throw Error("Invalid " + k);
      out[k] = String(v[k]).trim();
    }
  }
  if (out.reviewDueDate && !/^\d{4}-\d{2}-\d{2}$/.test(out.reviewDueDate))
    throw Error("Invalid review date");
  if (
    out.estimatedCost &&
    (!/^\d+(?:\.\d{1,2})?$/.test(out.estimatedCost) || Number(out.estimatedCost) > 100000000)
  )
    throw Error("Invalid cost estimate");
  out.trainingAnswers = validateAnswers(v.trainingAnswers);
  if (v.language !== "en" && v.language !== "ms") throw Error("Invalid language");
  out.language = v.language;
  if (!v.milestones || typeof v.milestones !== "object" || Array.isArray(v.milestones))
    throw Error("Invalid milestones");
  for (const [id, item] of Object.entries(v.milestones)) {
    if (!milestones.some(([k]) => k === id) || !item || typeof item !== "object")
      throw Error("Invalid milestone");
    const m = item as Record<string, unknown>;
    if (!["not-started", "in-progress", "completed", "not-applicable"].includes(String(m.status)))
      throw Error("Invalid milestone status");
    for (const k of ["date", "reference", "notes"])
      if (typeof m[k] !== "string" || (m[k] as string).length > 4000)
        throw Error("Invalid milestone field");
    if (m.date && !/^\d{4}-\d{2}-\d{2}$/.test(String(m.date))) throw Error("Invalid date");
    if (m.status === "completed" && (!m.date || !String(m.reference).trim()))
      throw Error("Completed milestone requires date and reference");
    out.milestones[id as MilestoneKey] = {
      status: m.status as Milestone["status"],
      date: String(m.date),
      reference: String(m.reference),
      notes: String(m.notes),
    };
  }
  return out;
}
export type CatalogueRow = {
  id: string;
  key: string;
  document: string;
  clause: string;
  title: string;
  scheme?: string;
  guidance?: string;
  section?: string;
  kind?: string;
};
export const extraRows: CatalogueRow[] = [
  ...commonTopics.map((t) => ({
    id: "AZ-" + t.id,
    key: "AZ_" + t.id,
    document: "AZKAR working checklist",
    clause: "Operational review",
    title: t.title,
    guidance: t.evidence,
    section: t.title,
    kind: "GUIDANCE",
  })),
  ...schemes.flatMap((s) =>
    s.topics.map((t, i) => ({
      id: "AZ-" + s.id + "-" + (i + 1),
      key: "AZ_" + s.id + "_" + (i + 1),
      document: "AZKAR scheme working checklist",
      clause: s.standard,
      title: t,
      guidance:
        "Review applicable official requirements and record evidence for " + t.toLowerCase() + ".",
      scheme: s.id,
      section: "Scheme-specific controls",
      kind: "GUIDANCE",
    })),
  ),
];
export function selectedScheme(value: string) {
  return schemes.find((s) => s.id === value || s.name.toLowerCase() === value.toLowerCase());
}
export function rowScope(r: CatalogueRow): string[] {
  if (r.scheme) return [r.scheme];
  const k = r.key;
  if (/^(FOOD_PREMISES_|SCHEME_FOOD_PREMISES|BRAND_CHAIN_)/.test(k)) return ["premises"];
  if (/^(SLAUGHTER|SCHEME_SLAUGHTERHOUSE)/.test(k)) return ["slaughter"];
  if (/^(LOGISTICS_|SCHEME_LOGISTICS)/.test(k) && k !== "LOGISTICS_SPHM_PRIORITY")
    return ["logistics"];
  if (/^(OEM_|SCHEME_OEM|SCHEME_CONTRACT_MANUFACTURING)/.test(k)) return ["oem"];
  if (/^FOOD_SCHEME_/.test(k)) return ["food"];
  if (/^COSMETIC_SCHEME_/.test(k)) return ["cosmetics"];
  if (/^PHARMA_SCHEME_/.test(k)) return ["pharma"];
  if (/^MEDICAL_DEVICE_SCHEME_/.test(k)) return ["medical"];
  if (/^CONSUMABLE_GOODS_SCHEME_/.test(k)) return ["goods"];
  if (/^SCHEME_PRODUCT_|^SCHEME_FOOD_COSMETIC_PHARMA/.test(k))
    return ["food", "goods", "cosmetics", "pharma", "medical"];
  return [];
}
export function derivePreparationRegime(
  scheme: string,
  j: Journey,
): "HAS" | "IHCS" | "Undetermined" {
  const s = selectedScheme(scheme)?.id;
  const large = ["Large", "Medium"].includes(j.industrySize),
    small = ["Small", "Micro"].includes(j.industrySize);
  if (!s) return "Undetermined";
  if (s === "premises") {
    if (["Hotel", "Centralized cafeteria", "Chain premises"].includes(j.businessType)) return "HAS";
    if (j.businessType === "Catering / central kitchen / convention centre")
      return large ? "HAS" : small ? "IHCS" : "Undetermined";
    if (j.businessType === "Other food premises") return "IHCS";
    return "Undetermined";
  }
  if (s === "slaughter" && j.industrySize === "Micro") return "Undetermined";
  return large ? "HAS" : small ? "IHCS" : "Undetermined";
}
export function relevantRows(rows: CatalogueRow[], scheme: string, j?: Journey) {
  const s = selectedScheme(scheme);
  const regime = j ? derivePreparationRegime(scheme, j) : "Undetermined";
  return rows.filter((r) => {
    if (
      r.document === "INTERNAL" ||
      r.kind === "INTERNAL" ||
      (s && rowScope(r).length && !rowScope(r).includes(s.id))
    )
      return false;
    if (regime === "HAS" && r.document === "MHMS2020" && /(^IHCS_|_IHCS_)/.test(r.key))
      return false;
    if (
      regime === "IHCS" &&
      r.document === "MHMS2020" &&
      /^(HAS_MANUAL|HAS_REVIEW|HALAL_EXECUTIVE|JKHD|INTERNAL_AUDIT|HCP_DETERMINATION|HALAL_RISK_PLAN|MOCK_RECALL_FREQUENCY|SCHEME_.*_HE_PER_BRANCH|SCHEME_.*_JKHD|SCHEME_.*_FLOWCHART|SCHEME_LOGISTICS_(ADDITIONAL_ACTIVITIES|THIRD_PARTY|TRADING_PRODUCTS)|SCHEME_OEM_(CUSTOMER_CONTROL|LISTS))/.test(
        r.key,
      )
    )
      return false;
    return true;
  });
}
export function sectionFor(r: CatalogueRow) {
  if (r.section) return r.section;
  if (rowScope(r).length) return "Scheme-specific controls";
  const k = r.key;
  if (/RAW_MATERIAL|SUPPLIER/.test(k)) return "Raw materials and suppliers";
  if (/TRAIN|PERSONNEL|WORKER|EXECUTIVE|JKHD|AUDIT/.test(k))
    return "Governance, training and audit";
  if (/TRACE|RECALL|DOCUMENT|RECORD|NCR/.test(k)) return "Evidence and traceability";
  if (/RISK|HCP|PROCESS|SERTU|SANIT|STORAGE|EQUIPMENT|TRANSPORT/.test(k))
    return "Premises and process controls";
  return "Business and regulatory readiness";
}
export function milestoneRows(j: Journey) {
  return milestones.map(([id, label]) => {
    const m = j.milestones[id];
    return [label, m?.status ?? "not-started", m?.date ?? "", m?.reference ?? "", m?.notes ?? ""];
  });
}
