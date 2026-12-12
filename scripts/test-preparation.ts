import assert from "node:assert/strict";
import {
  blankWorkspace,
  blankCheck,
  catalogue,
  evaluate,
  validateWorkspace,
} from "../src/lib/domain/preparation";
import { generatePreparation } from "../src/lib/data/preparation-export";
import JSZip from "jszip";
async function main() {
  assert(catalogue.length > 100);
  const w = blankWorkspace();
  assert.equal(evaluate(w).score, 0);
  assert.equal(evaluate(w).reviewComplete, false);
  w.checks[catalogue[0].id] = { ...blankCheck, status: "verified" };
  assert.equal(evaluate(w).verified, 0);
  w.checks[catalogue[0].id] = {
    ...blankCheck,
    status: "verified",
    source: "Test source",
    evidence: "Synthetic reference",
  };
  assert.equal(evaluate(w).verified, 1);
  w.checks[catalogue[1].id] = {
    ...blankCheck,
    status: "not-applicable",
    source: "Test source",
    action: "Synthetic rationale",
  };
  assert.equal(evaluate(w).excluded, 1);
  assert.throws(() => validateWorkspace({ ...w, revision: -1 }));
  assert.throws(() => validateWorkspace({ ...w, checks: { bogus: blankCheck } }));
  assert.deepEqual(validateWorkspace(w), w);
  for (const f of ["docx", "xlsx", "pdf", "zip"] as const) {
    const bytes = await generatePreparation(w, "practice", f);
    assert(bytes.length > 100);
    if (f === "pdf") assert.equal(bytes.subarray(0, 4).toString(), "%PDF");
    else {
      const zip = await JSZip.loadAsync(bytes);
      if (f === "docx")
        assert(
          (await zip.file("word/document.xml")?.async("string"))?.includes(
            "Mock audit and training",
          ),
        );
      if (f === "xlsx") assert(zip.file("xl/workbook.xml"));
      if (f === "zip") {
        assert(zip.file("manifest.json"));
        assert(zip.file("preparation-report.pdf"));
        assert(
          (await zip.file("READ-ME.txt")?.async("string"))?.includes("Mock audit and training"),
        );
      }
    }
    console.log("PASS " + f + " " + bytes.length + " bytes");
  }
  console.log("PASS validation, evidence gating, applicability and export structure");
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
