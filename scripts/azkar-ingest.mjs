import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
const root = process.cwd(),
  parent = path.dirname(root),
  dest = path.join(root, "knowledge", "azkar");
fs.mkdirSync(dest, { recursive: true });
const list = [
  [
    "mhms",
    "MHMS 2020",
    "MHMS2020_OFFICIAL-FULLTEXT.txt",
    "official-copy",
    "https://www.halal.gov.my/",
  ],
  [
    "mpphm-amendment",
    "2026 certification amendment research",
    "ppshmbil1-2026-amended-manual-full-parse.md",
    "review-required",
    "https://www.halal.gov.my/",
  ],
  [
    "circulars",
    "2026 circular research",
    "jakim-circulars-2026-parsed.md",
    "review-required",
    "https://www.halal.gov.my/",
  ],
  [
    "sertu",
    "JAKIM sertu guidance",
    "GARIS_PANDUAN_SERTU_JAKIM-FULLTEXT.txt",
    "official-copy",
    "https://www.halal.gov.my/",
  ],
  [
    "standards",
    "Malaysian Standards reference research",
    "JAKIM_MS_Standards_Full_Elaborated_Details.md",
    "review-required",
    "https://mysol.jsm.gov.my/",
  ],
  [
    "logistics",
    "Logistics and warehousing",
    "TRAINING_PLAYBOOK_1_MS2400_Logistics_Warehouse.md",
    "training",
    "",
  ],
  ["executive", "Halal Executive", "TRAINING_PLAYBOOK_2_Halal_Executive.md", "training", ""],
  ["has", "Halal Assurance System", "TRAINING_PLAYBOOK_3_HAS.md", "training", ""],
  ["ihcs", "Internal Halal Control System", "TRAINING_PLAYBOOK_4_IHCS.md", "training", ""],
  [
    "portal",
    "MYeHALAL and MyHALALINGREDIENTS",
    "TRAINING_PLAYBOOK_5_MYeHALAL_MyHALALINGREDIENTS.md",
    "training",
    "",
  ],
  [
    "audit",
    "Food safety and internal audit",
    "TRAINING_PLAYBOOK_6_Halal_FoodSafety_Internal_Audit.md",
    "training",
    "",
  ],
  [
    "certification",
    "Certification preparation",
    "TRAINING_PLAYBOOK_7_Ultimate_Certification_Guide.md",
    "training",
    "",
  ],
  [
    "external-audit",
    "External audit preparation",
    "TRAINING_PLAYBOOK_8_External_Audit_Preparation.md",
    "training",
    "",
  ],
  [
    "checklist",
    "Audit checklist",
    "TRAINING_PLAYBOOK_9_JAKIM_Audit_Checklist_2026.md",
    "training",
    "",
  ],
  [
    "international",
    "International certification",
    "TRAINING_PLAYBOOK_10_International_Certification.md",
    "training",
    "",
  ],
  [
    "mhms-companion",
    "MHMS implementation companion",
    "TRAINING_PLAYBOOK_11_MHMS2020_Web_Companion.md",
    "training",
    "",
  ],
];
const sources = [];
for (const [id, title, file, kind, url] of list) {
  const p = path.join(parent, file);
  if (!fs.existsSync(p)) {
    console.log("MISSING " + id);
    continue;
  }
  const bytes = fs.readFileSync(p);
  fs.writeFileSync(path.join(dest, id + ".txt"), bytes);
  sources.push({
    id,
    title,
    file,
    kind,
    url,
    sha256: crypto.createHash("sha256").update(bytes).digest("hex"),
    bytes: bytes.length,
    ingestedAt: new Date().toISOString(),
    reviewStatus: "pending-expert-review",
  });
}
fs.writeFileSync(path.join(dest, "manifest.json"), JSON.stringify(sources, null, 2));
console.log(
  "Ingested " +
    sources.length +
    " sources (" +
    sources.reduce((a, s) => a + s.bytes, 0) +
    " bytes)",
);
