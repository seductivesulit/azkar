import assert from "node:assert/strict";
import { blankWorkspace } from "../src/lib/domain/preparation";
import { documentTemplates } from "../src/lib/domain/azkar-document-templates";
import { generateTemplate, generateTemplatePack } from "../src/lib/data/azkar-document-studio";
import JSZip from "jszip";
async function main() {
  const w = blankWorkspace();
  w.scheme = "logistics";
  w.applicant = "SYNTHETIC DOCUMENT TEST";
  w.premises = "Test warehouse";
  w.scope = "Storage services";
  w.journey.picName = "Test coordinator";
  assert.equal(new Set(documentTemplates.map((t) => t.id)).size, documentTemplates.length);
  assert(documentTemplates.length >= 30);
  const pack = await generateTemplatePack(w, "application");
  assert.equal(Object.keys(pack).length, documentTemplates.length);
  for (const [name, bytes] of Object.entries(pack)) {
    const zip = await JSZip.loadAsync(bytes);
    const xml = await zip.file("word/document.xml")!.async("string");
    assert(xml.includes("SYNTHETIC DOCUMENT TEST"), name);
    assert(xml.includes("Illustrative example"), name);
    assert(zip.file("word/header1.xml"), name);
  }
  for (const format of ["docx", "xlsx", "pdf"] as const) {
    const bytes = await generateTemplate(w, "application", "application", format);
    assert(bytes.length > 100);
    if (format === "pdf") assert.equal(bytes.subarray(0, 4).toString(), "%PDF");
    else assert((await JSZip.loadAsync(bytes)).files);
  }
  console.log(
    "PASS " +
      documentTemplates.length +
      " document templates, DOCX control fields and illustrative examples, individual XLSX/PDF/DOCX",
  );
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
