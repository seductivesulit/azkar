// Educational evidence triage, never a fatwa or certification decision.
export const origins = [
  "plant",
  "animal",
  "microbial",
  "mineral",
  "synthetic",
  "mixed",
  "unknown",
] as const;
export const evidenceKeys = [
  "manufacturer",
  "composition",
  "origin",
  "process",
  "processingAids",
  "crossContact",
  "lotTraceability",
  "certificateScope",
] as const;
export type Origin = (typeof origins)[number];
export type EvidenceKey = (typeof evidenceKeys)[number];
export type Material = {
  name: string;
  origin: Origin;
  certificate: "matched" | "missing" | "expired" | "mismatch" | "not-assessed";
  evidence: Record<EvidenceKey, boolean>;
};
export const evidenceLabels: Record<EvidenceKey, string> = {
  manufacturer: "Manufacturer and exact manufacturing site",
  composition: "Full composition and sub-ingredients",
  origin: "Source/species and origin declaration",
  process: "Manufacturing process and change controls",
  processingAids: "Processing aids, fermentation media and carriers",
  crossContact: "Shared equipment, cleaning and segregation evidence",
  lotTraceability: "Lot identification and delivery traceability",
  certificateScope: "Applicable certificate, issuer, scope and validity reviewed",
};
const patterns: [RegExp, string, string][] = [
  [
    /\b(gelatin|gelatine|collagen|kolagen|e[ -]?441)\b/i,
    "Animal-source or protein identity",
    "Verify species, tissue, slaughter provenance where applicable, manufacturing and certificate scope.",
  ],
  [
    /\b(glycerol|glycerin|glycerine|gliserin|stearic acid|stearate|mono[ -]?and[ -]?diglycerides|e[ -]?(422|470[ab]?|471|472[a-f]?|570))\b/i,
    "Variable feedstock",
    "Verify fatty-acid or glycerol feedstock, manufacturer and processing aids.",
  ],
  [
    /\b(rennet|enzyme[s]?|enzim|pepsin|lipase|amylase|ferment|fermentation|culture[s]?)\b/i,
    "Enzyme or microbial process",
    "Verify organism, media, enzyme source, carriers and downstream processing.",
  ],
  [
    /\b(ethanol|ethyl alcohol|alcohol|alkohol|flavou?r(?:ing)?|perisa|extract)\b/i,
    "Solvent, flavour or extract",
    "Verify purpose, source, concentration, process and applicable scheme-specific authority.",
  ],
  [
    /\b(carmine|cochineal|e[ -]?120|shellac|e[ -]?904|lard|porcine|pork|babi)\b/i,
    "Source-sensitive material",
    "Escalate for competent review of identity, source and applicable authority.",
  ],
];
export function triageMaterial(m: Material) {
  if (
    !m.name.trim() ||
    m.name.length > 150 ||
    !origins.includes(m.origin) ||
    !["matched", "missing", "expired", "mismatch", "not-assessed"].includes(m.certificate) ||
    !evidenceKeys.every((k) => typeof m.evidence[k] === "boolean")
  )
    throw Error("Invalid material evidence");
  const missing = evidenceKeys.filter((k) => !m.evidence[k]);
  const flags = patterns
    .filter(([re]) => re.test(m.name.normalize("NFKC")))
    .map(([, title, action]) => ({ title, action }));
  if (["animal", "mixed", "unknown", "microbial"].includes(m.origin))
    flags.push({
      title: "Origin requires documented review",
      action:
        "Reconcile the declared material origin, actual supplier/manufacturer and process evidence.",
    });
  const hold = m.certificate === "expired" || m.certificate === "mismatch";
  const status = hold
    ? "HOLD_FOR_REVIEW"
    : missing.length || m.certificate !== "matched"
      ? "EVIDENCE_INCOMPLETE"
      : flags.length
        ? "SPECIALIST_REVIEW"
        : "READY_FOR_DOCUMENT_REVIEW";
  return {
    status,
    missing: missing.map((k) => ({ key: k, label: evidenceLabels[k] })),
    flags,
    certificate: m.certificate,
    reviewOnly: true as const,
    ruleVersion: "1.0.0",
    notice:
      "Training triage only. A checked item is a user declaration, not verified evidence. No result declares Halal, Haram or official certification. Apply the current scheme and competent authority review.",
  };
}
