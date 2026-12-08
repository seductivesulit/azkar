import assert from "node:assert/strict";
import { computeReadiness } from "../src/lib/domain/compliance";
import { ALERT_TEXT } from "../src/lib/domain/alerts";
import { translate } from "../src/lib/i18n";
const input = {
  activeCertificates: 0,
  approvedDocuments: 0,
  requiredDocuments: 1,
  completedAudits: 0,
  requiredAudits: 1,
  approvedSuppliers: 0,
  totalSuppliers: 1,
  validatedRawMaterials: 0,
  totalRawMaterials: 1,
  tracedBatches: 0,
  totalBatches: 1,
  hasManualApproved: false,
  halalPolicyActive: false,
  trainedPersonnel: 0,
  totalPersonnel: 1,
  openBlockingNcrs: 2,
};
const r = computeReadiness(input);
assert.equal(
  r.recommendations.find((x) => x.id === "audit-missing")?.description,
  "No internal Halal audit recorded — required by MHMS",
);
assert.equal(translate("Overdue NCR: DEMO-NCR-2026-01", "en"), "Overdue NCR: DEMO-NCR-2026-01");
assert.equal(translate("Overdue NCR: DEMO-NCR-2026-01", "ms"), "NCR lewat: DEMO-NCR-2026-01");
assert.equal(translate("NCR en retard : DEMO-NCR-2026-01", "en"), "Overdue NCR : DEMO-NCR-2026-01");
assert.equal(
  translate("1/2 meetings this year (MHMS §5(4)(l))", "ms"),
  "1/2 mesyuarat tahun ini (MHMS §5(4)(l))",
);
assert.equal(translate("2 open blocking NCR(s)", "ms"), "2 NCR penghalang masih terbuka");
for (const row of Object.values(ALERT_TEXT)) {
  assert(
    !/Réunion|Manuel|Politique|Certificat |NCR en retard|Fournisseur|L'action/.test(row.title),
  );
  assert.equal(translate(row.title, "en"), row.title);
}
console.log(
  "PASS English operational messages, Malay dynamic parameters and legacy French compatibility",
);
