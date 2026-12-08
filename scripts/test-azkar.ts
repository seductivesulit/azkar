import assert from "node:assert/strict";
import {
  schemes,
  validateJourney,
  blankJourney,
  rowScope,
  sectionFor,
  milestones,
} from "../src/lib/domain/azkar-journey";
import {
  catalogue,
  activeCatalogue,
  blankWorkspace,
  blankCheck,
  evaluate,
  validateWorkspace,
} from "../src/lib/domain/preparation";
import { generatePreparation, report } from "../src/lib/data/preparation-export";
import JSZip from "jszip";
async function main() {
  assert.equal(schemes.length, 9);
  assert.equal(new Set(catalogue.map((r) => r.id)).size, catalogue.length);
  assert.equal(milestones.length, 9);
  for (const scheme of schemes) {
    const w = blankWorkspace();
    w.scheme = scheme.id;
    const rows = activeCatalogue(w);
    assert(rows.length > 40);
    assert(rows.some((r) => r.scheme === scheme.id));
    assert(!rows.some((r) => r.scheme && r.scheme !== scheme.id));
    assert(rows.every((r) => r.document !== "INTERNAL"));
    assert(rows.every((r) => sectionFor(r).length > 0));
    assert(rows.every((r) => !rowScope(r).length || rowScope(r).includes(scheme.id)));
    console.log("PASS scheme " + scheme.id + " " + rows.length + " candidate controls");
  }
  const old = blankWorkspace();
  const { journey: ignored, ...legacy } = old;
  void ignored;
  assert.deepEqual(validateWorkspace(legacy).journey, blankJourney());
  const w = blankWorkspace();
  w.scheme = "logistics";
  w.applicant = "Test Logistics";
  w.registration = "TEST";
  w.premises = "Training site";
  w.scope = "Warehouse";
  w.journey.picName = "Test PIC";
  w.journey.picEmail = "pic@example.test";
  w.journey.industrySize = "Small";
  assert(evaluate(w).profileComplete);
  assert.throws(() =>
    validateJourney({
      ...w.journey,
      milestones: { assessment: { status: "completed", date: "", reference: "", notes: "" } },
    }),
  );
  w.journey.milestones.assessment = {
    status: "completed",
    date: "2026-12-05",
    reference: "Test assessment",
    notes: "Test only",
  };
  assert.equal(validateWorkspace(w).journey.milestones.assessment?.reference, "Test assessment");
  const r = activeCatalogue(w)[0];
  w.checks[r.id] = { ...blankCheck, status: "verified", source: "Source", evidence: "Evidence" };
  assert.equal(evaluate(w).verified, 1);
  assert.equal(evaluate(w).reviewComplete, false);
  const data = report(w, "application");
  assert(data.profile.some((row) => row.includes("Test PIC")));
  assert(data.milestones.some((row) => row.includes("Test assessment")));
  const zip = await JSZip.loadAsync(await generatePreparation(w, "application", "zip"));
  const doc = await JSZip.loadAsync(await zip.file("preparation-report.docx")!.async("nodebuffer"));
  const xml = await doc.file("word/document.xml")!.async("string");
  assert(xml.includes("AZKAR") && xml.includes("Test PIC") && xml.includes("Test assessment"));
  assert(!xml.includes("TAQYID"));
  console.log(
    "PASS legacy compatibility, unique IDs, scheme filtering, applicant/PIC, milestone validation and report branding",
  );
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
