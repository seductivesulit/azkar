import assert from "node:assert/strict";
import { computeReadiness } from "../src/lib/domain/compliance";
const input = {
  activeCertificates: 0,
  certificateTrackingApplicable: false,
  approvedDocuments: 20,
  requiredDocuments: 10,
  completedAudits: 5,
  requiredAudits: 1,
  approvedSuppliers: 10,
  totalSuppliers: 10,
  validatedRawMaterials: 10,
  totalRawMaterials: 10,
  tracedBatches: 12,
  totalBatches: 10,
  hasManualApproved: true,
  halalPolicyActive: true,
  trainedPersonnel: 20,
  totalPersonnel: 10,
  openBlockingNcrs: 0,
};
const result = computeReadiness(input);
assert.equal(result.score, 100);
assert(result.neutralizedPillars.includes("certificates"));
assert(Object.values(result.scoreBreakdown).every((v) => v >= 0 && v <= 100));
const blocked = computeReadiness({ ...input, openBlockingNcrs: 1 });
assert.equal(blocked.levelBlocked, true);
assert.equal(blocked.level, "D");
assert.equal(blocked.score, 49);
const ihcs = computeReadiness({ ...input, requiredAudits: 0 });
assert(ihcs.neutralizedPillars.includes("audits"));
assert.equal(ihcs.score, 100);
console.log(
  "PASS bounded scoring, first-time applicant certificate normalization, IHCS audit normalization and critical NCR gate",
);
