import { generateTemplatePack } from "./azkar-document-studio";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
} from "docx";
import ExcelJS from "exceljs";
import PDFDocument from "pdfkit";
import JSZip from "jszip";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import {
  activeCatalogue,
  blankCheck,
  evaluate,
  type Mode,
  type Workspace,
} from "@/lib/domain/preparation";

import { trainingResult } from "@/lib/domain/azkar-training";
import { milestoneRows, selectedScheme, derivePreparationRegime } from "@/lib/domain/azkar-journey";
type ReportRow = string[];
export const formats = ["docx", "xlsx", "pdf", "zip"] as const;
export type Format = (typeof formats)[number];
export const mime: Record<Format, string> = {
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  pdf: "application/pdf",
  zip: "application/zip",
};
export function report(w: Workspace, mode: Mode) {
  const label =
    mode === "practice" ? "Mock audit and training" : "Halal certification application preparation";
  const summary = evaluate(w);
  const profile: ReportRow[] = [
    ["Applicant", w.applicant],
    ["Registration", w.registration],
    ["Premises", w.premises],
    ["Scheme", selectedScheme(w.scheme)?.name ?? w.scheme],
    ["Industry category", w.journey.industrySize],
    ["Business type", w.journey.businessType],
    ["Application type", w.journey.applicationType],
    ["Person in charge", w.journey.picName],
    ["PIC email", w.journey.picEmail],
    ["Logistics scope", w.journey.logisticsScope],
    ["MHMS system", derivePreparationRegime(w.scheme, w.journey)],
    ["Review due date", w.journey.reviewDueDate],
    ["Estimated preparation cost (RM)", w.journey.estimatedCost],
    ["Cost basis", w.journey.costBasis],
    ["Scope", w.scope],
    ["Revision", String(w.revision)],
    ["Self-assessment review", summary.reviewComplete ? "Recorded complete" : "Incomplete"],
    ["Self-assessment coverage", summary.score + "%"],
    ["Open gaps", String(summary.gaps)],
    ["Pending", String(summary.pending)],
  ];
  const headings = [
    "ID",
    "Requirement",
    "Recovered reference",
    "Status",
    "Authoritative source / edition",
    "Evidence reference",
    "CAPA / rationale",
  ];
  const rows = activeCatalogue(w).map((r) => {
    const c = w.checks[r.id] ?? blankCheck;
    return [r.id, r.title, r.document + " " + r.clause, c.status, c.source, c.evidence, c.action];
  });
  const papers: ReportRow[] = [
    ["Site inspection", w.inspection],
    ["Interviews", w.interview],
    ["Sampling / traceability", w.sampling],
    ["Training and competency", w.training],
    [
      "Scenario exercise result",
      JSON.stringify(trainingResult(selectedScheme(w.scheme)?.id ?? "", w.journey.trainingAnswers)),
    ],
    ["Corrective actions and effectiveness", w.corrective],
  ];
  const index: ReportRow[] = [
    ["Corporate and premises details", "Registration, licences, floor plans, site scope"],
    ["Application worksheet", "Scheme, products/services, contact details, declarations"],
    ["HAS / IHCS", "Approved manual, policy, appointments, procedures and review"],
    ["Ingredient / supplier", "Master lists, specifications, current certificates and evaluations"],
    ["Product / process", "SKU list, formulations, process maps, risk assessment and HCP records"],
    ["Traceability / logistics", "Batch records, mass balance, transport, storage and recall"],
    ["Training / internal audit", "Competency records, audit plan, findings and CAPA evidence"],
    ["Scientific / sanitation", "Applicable laboratory results, cleaning and sertu records"],
    ["Final review", "Applicable official checklist, actual attachments and human approval"],
  ];
  return {
    label,
    summary,
    profile,
    headings,
    rows,
    papers,
    index,
    milestones: milestoneRows(w.journey),
    generatedAt: new Date().toISOString(),
    notice:
      "Document provenance: locally recovered requirement catalogue; source verification status is recorded per requirement. Evidence references and attached files are listed separately.",
  };
}
type Report = ReturnType<typeof report>;
const p = (text: string, heading?: typeof HeadingLevel.HEADING_1 | typeof HeadingLevel.HEADING_2) =>
  new Paragraph({ text, heading, spacing: { after: 100 } });
const table = (rows: ReportRow[]) =>
  new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: rows.map(
      (r, i) =>
        new TableRow({
          children: r.map(
            (s) =>
              new TableCell({
                children: [
                  new Paragraph({ children: [new TextRun({ text: s || "—", bold: i === 0 })] }),
                ],
              }),
          ),
        }),
    ),
  });
async function makeDocx(r: Report) {
  return Packer.toBuffer(
    new Document({
      sections: [
        {
          children: [
            p("AZKAR | Certification preparation", HeadingLevel.HEADING_1),
            p("Workspace: " + r.label),
            p("Generated: " + r.generatedAt),
            p("Applicant profile", HeadingLevel.HEADING_2),
            table([["Field", "Value"], ...r.profile]),
            p("Candidate document index", HeadingLevel.HEADING_2),
            table([["Category", "Evidence to collect if applicable"], ...r.index]),
            p("Audit and training working papers", HeadingLevel.HEADING_2),
            ...r.papers.flatMap(([k, v]) => [p(k, HeadingLevel.HEADING_2), p(v || "Not recorded")]),
            p("Certification journey", HeadingLevel.HEADING_2),
            table([["Milestone", "Status", "Date", "Reference", "Notes"], ...r.milestones]),
            p("Requirement-by-requirement review", HeadingLevel.HEADING_2),
            ...r.rows.flatMap(([id, title, ref, status, source, evidence, action]) => [
              p(id + ". " + title, HeadingLevel.HEADING_2),
              p(ref + " | " + status),
              p("Authoritative source: " + (source || "Pending")),
              p("Evidence: " + (evidence || "Pending")),
              p("Action / rationale: " + (action || "Pending")),
            ]),
          ],
        },
      ],
    }),
  );
}
async function makeXlsx(r: Report) {
  const book = new ExcelJS.Workbook();
  book.creator = "AZKAR";
  book.created = new Date();
  function sheet(name: string, headers: string[], rows: ReportRow[], widths: number[]) {
    const s = book.addWorksheet(name, { views: [{ state: "frozen", ySplit: 3 }] });
    s.addRow(["Workspace: " + r.label]);
    s.addRow(["Generated: " + r.generatedAt]);
    s.addRow(headers);
    for (const row of rows) s.addRow(row);
    widths.forEach((w, i) => (s.getColumn(i + 1).width = w));
    for (const n of [1, 3]) {
      s.getRow(n).font = { bold: true, color: { argb: "FFFFFFFF" } };
      s.getRow(n).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF115E59" } };
    }
    s.eachRow((row) => {
      row.alignment = { vertical: "top", wrapText: true };
    });
    s.getRow(2).height = 54;
    s.autoFilter = { from: { row: 3, column: 1 }, to: { row: 3, column: headers.length } };
  }
  sheet("Profile", ["Field", "Value"], r.profile, [32, 72]);
  sheet("Requirements", r.headings, r.rows, [8, 50, 25, 20, 40, 55, 55]);
  sheet("Document index", ["Category", "Evidence to collect"], r.index, [32, 90]);
  sheet(
    "Journey",
    ["Milestone", "Status", "Date", "Reference", "Notes"],
    r.milestones,
    [35, 20, 18, 40, 55],
  );
  sheet("Working papers", ["Category", "Working paper"], r.papers, [35, 100]);
  return Buffer.from(await book.xlsx.writeBuffer());
}
async function makePdf(r: Report): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: 48,
      bufferPages: true,
      info: { Title: "AZKAR Preparation Report" },
    });
    const chunks: Buffer[] = [];
    doc.on("data", (b: Buffer) => chunks.push(b));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    const font =
      process.platform === "win32"
        ? "C:/Windows/Fonts/arial.ttf"
        : "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf";
    if (existsSync(font)) doc.font(font);
    const title = (t: string) => {
      doc.moveDown(0.5).fontSize(15).fillColor("#115e59").text(t).moveDown(0.3);
    };
    const line = (t: string) => {
      doc
        .fontSize(10)
        .fillColor("#17212b")
        .text(t || "—", { lineGap: 2 })
        .moveDown(0.25);
    };
    title("AZKAR | Certification preparation");
    line("Workspace: " + r.label);
    line("Generated: " + r.generatedAt);
    title("Applicant profile");
    for (const [k, v] of r.profile) line(k + ": " + (v || "Not recorded"));
    title("Candidate document index");
    for (const [k, v] of r.index) line(k + ": " + v);
    title("Working papers");
    for (const [k, v] of r.papers) line(k + ": " + (v || "Not recorded"));
    title("Certification journey");
    for (const row of r.milestones) line(row.join(" | "));
    doc.addPage();
    title("Requirement review");
    for (const [id, t, ref, status, source, evidence, action] of r.rows) {
      if (doc.y > 690) doc.addPage();
      line(id + ". " + t + " | " + ref + " | " + status);
      line(
        "Source: " +
          (source || "Pending") +
          " | Evidence: " +
          (evidence || "Pending") +
          " | Action: " +
          (action || "Pending"),
      );
    }
    const pages = doc.bufferedPageRange();
    for (let i = pages.start; i < pages.start + pages.count; i++) {
      doc.switchToPage(i);
      const old = doc.page.margins.bottom;
      doc.page.margins.bottom = 0;
      doc
        .fontSize(8)
        .fillColor("#475569")
        .text("AZKAR  |  " + (i + 1) + "/" + pages.count, 48, 805, {
          width: 499,
          align: "center",
          lineBreak: false,
        });
      doc.page.margins.bottom = old;
    }
    doc.end();
  });
}
export async function generatePreparation(
  w: Workspace,
  mode: Mode,
  format: Format,
  evidence: {
    id: string;
    requirementId: string;
    name: string;
    sha256: string;
    content: Uint8Array;
  }[] = [],
  independentReview?: {
    revision: number;
    current: boolean;
    accepted: number;
    excluded: number;
    changes: number;
    pending: number;
    highPriorityOpen: number;
    complete: boolean;
  } | null,
  clauseAssurance?: {
    total: number;
    validated: number;
    excluded: number;
    unresolved: number;
    complete: boolean;
  } | null,
) {
  const r = report(w, mode);
  if (mode === "application")
    r.profile.push([
      "Independent evidence review",
      independentReview?.current
        ? independentReview.complete
          ? "Complete for this revision"
          : "Incomplete — " +
            independentReview.accepted +
            " accepted, " +
            independentReview.pending +
            " pending, " +
            independentReview.changes +
            " changes required"
        : independentReview
          ? "Previous review superseded"
          : "Not assigned",
    ]);
  if (clauseAssurance)
    r.profile.push([
      "Source clause assurance",
      clauseAssurance.validated +
        " internally validated, " +
        clauseAssurance.excluded +
        " excluded, " +
        clauseAssurance.unresolved +
        " unresolved of " +
        clauseAssurance.total +
        " candidate regulatory controls; " +
        (clauseAssurance.complete
          ? "catalogue review complete; current authority requirements still apply"
          : "source validation incomplete"),
    ]);
  if (format === "docx") return makeDocx(r);
  if (format === "xlsx") return makeXlsx(r);
  if (format === "pdf") return makePdf(r);
  const zip = new JSZip();
  const entries: Record<string, Buffer> = {
    "preparation-report.docx": await makeDocx(r),
    "requirements-and-index.xlsx": await makeXlsx(r),
    "preparation-report.pdf": await makePdf(r),
    ...(await generateTemplatePack(w, mode)),
  };
  for (const f of evidence) {
    const name = "evidence/" + f.requirementId + "/" + f.id + "-" + f.name;
    const bytes = Buffer.from(f.content);
    if (createHash("sha256").update(bytes).digest("hex") !== f.sha256)
      throw Error("Evidence integrity mismatch");
    entries[name] = bytes;
  }
  for (const [name, bytes] of Object.entries(entries)) zip.file(name, bytes);
  zip.file(
    "READ-ME.txt",
    r.label +
      "\n" +
      r.notice +
      "\nEvidence attachments: see manifest.json.\nOfficial portal: https://myehalal.halal.gov.my/",
  );
  zip.file(
    "manifest.json",
    JSON.stringify(
      {
        mode,
        revision: w.revision,
        generatedAt: r.generatedAt,
        internalReview: r.summary,
        independentReview: independentReview ?? null,
        clauseAssurance: clauseAssurance ?? null,
        files: Object.entries(entries).map(([name, b]) => ({
          name,
          sha256: createHash("sha256").update(b).digest("hex"),
          bytes: b.length,
        })),
      },
      null,
      2,
    ),
  );
  return zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
}
