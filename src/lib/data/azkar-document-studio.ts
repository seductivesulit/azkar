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
  Header,
  Footer,
  PageNumber,
} from "docx";
import ExcelJS from "exceljs";
import PDFDocument from "pdfkit";
import { existsSync } from "node:fs";
import {
  documentTemplates,
  findTemplate,
  type DocumentTemplate,
} from "@/lib/domain/azkar-document-templates";
import { activeCatalogue, type Workspace, type Mode } from "@/lib/domain/preparation";
import { selectedScheme, derivePreparationRegime, milestoneRows } from "@/lib/domain/azkar-journey";
type Section = { title: string; rows: string[][] };
type TemplateFormat = "docx" | "xlsx" | "pdf";
function sections(w: Workspace, mode: Mode, t: DocumentTemplate): Section[] {
  const matches = new RegExp(t.match, "i");
  const refs = activeCatalogue(w).filter((r) => matches.test(r.key));
  const control = [
    ["Field", "Value"],
    ["Document ID", "AZ-" + t.id.toUpperCase()],
    ["Applicant", w.applicant],
    ["Premises", w.premises],
    ["Scope", w.scope],
    ["Scheme", selectedScheme(w.scheme)?.name ?? w.scheme],
    ["Management system", derivePreparationRegime(w.scheme, w.journey)],
    ["Workspace", mode === "practice" ? "Mock audit and training" : "Application preparation"],
    ["Revision", String(w.revision)],
    ["PIC", w.journey.picName],
    ["Review date", w.journey.reviewDueDate],
    ["Effective date", ""],
    ["Prepared by", ""],
    ["Reviewed by", ""],
    ["Approved by / signature", ""],
  ];
  const instructions = [
    ["Topic", "Guidance"],
    ["Purpose", t.purpose],
    ["When needed", t.when],
    ["Responsible role", t.owner],
    ["Implementation", t.guidance],
    ["Supporting evidence", t.requiredEvidence],
    ["Common mistake", t.commonMistake],
    [
      "Review and approval",
      "Reconcile actual operations and source requirements, verify evidence, resolve gaps, review and record approval before issuing the controlled document.",
    ],
  ];
  let rows = [
    t.columns,
    t.columns.map(() => ""),
    t.columns.map(() => ""),
    t.columns.map(() => ""),
    t.columns.map(() => ""),
  ];
  if (t.id === "application")
    rows = [
      t.columns,
      ...[
        ["Applicant", w.applicant],
        ["Registration", w.registration],
        ["Site", w.premises],
        ["Scope", w.scope],
        ["PIC", w.journey.picName],
        ["PIC email", w.journey.picEmail],
        ["Scheme", selectedScheme(w.scheme)?.name ?? w.scheme],
      ].map(([k, v]) => [k, v, "", ""]),
      ...milestoneRows(w.journey).map((m) => [m[0], m[1], m[3], m[2]]),
    ];
  if (t.id === "preaudit")
    rows = [
      t.columns,
      ...refs.map((r) => [
        r.document,
        r.title,
        w.checks[r.id]?.evidence ?? "",
        t.owner,
        w.checks[r.id]?.status ?? "pending",
        w.checks[r.id]?.action ?? "",
        "",
      ]),
    ];
  if (t.id === "capa" || t.id === "ncr")
    rows = [
      t.columns,
      ...refs
        .filter((r) => w.checks[r.id]?.status === "gap")
        .map((r) =>
          t.id === "capa"
            ? [r.id, "", "", w.checks[r.id]?.action ?? "", "", "", "", ""]
            : [
                r.id,
                r.title,
                "",
                w.checks[r.id]?.evidence ?? "",
                "",
                w.checks[r.id]?.action ?? "",
                "",
              ],
        ),
      t.columns.map(() => ""),
    ];
  const sourceRows = [
    ["Requirement reference", "Description", "Evidence reference", "Review status"],
    ...refs
      .slice(0, 45)
      .map((r) => [
        r.document + " " + r.clause,
        r.title,
        w.checks[r.id]?.evidence ?? "",
        w.checks[r.id]?.source ? "Source recorded" : "Source review pending",
      ]),
  ];
  const result: Section[] = [
    { title: "Document control", rows: control },
    { title: "Preparation and review guidance", rows: instructions },
    { title: "Candidate applicable references", rows: sourceRows },
    { title: "Applicant working record", rows },
  ];
  const working =
    t.id === "audit-report"
      ? w.inspection + "\n" + w.interview
      : t.id === "training"
        ? w.training
        : t.id === "traceability"
          ? w.sampling
          : t.id === "capa"
            ? w.corrective
            : "";
  if (working.trim())
    result.push({ title: "Recorded workspace notes", rows: [["Notes"], [working]] });
  result.push(
    {
      title: "Illustrative example (separate from applicant records)",
      rows: [["Example"], [t.example]],
    },
    {
      title: "Revision and approval record",
      rows: [
        ["Revision", "Date", "Change", "Prepared by", "Approved by"],
        [String(w.revision), "", "", "", ""],
      ],
    },
  );
  return result;
}
function table(rows: string[][]) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: rows.map(
      (r, i) =>
        new TableRow({
          children: r.map(
            (s) =>
              new TableCell({
                shading: i === 0 ? { fill: "DDEFEA" } : undefined,
                children: [
                  new Paragraph({
                    children: [new TextRun({ text: s || " ", bold: i === 0, size: 20 })],
                  }),
                ],
              }),
          ),
        }),
    ),
  });
}
async function word(title: string, ss: Section[]) {
  return Packer.toBuffer(
    new Document({
      creator: "AZKAR",
      title,
      sections: [
        {
          headers: {
            default: new Header({
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: "AZKAR  |  HALAL DOCUMENTATION STUDIO",
                      bold: true,
                      color: "115E59",
                      size: 18,
                    }),
                  ],
                }),
              ],
            }),
          },
          footers: {
            default: new Footer({
              children: [
                new Paragraph({
                  children: [
                    new TextRun("AZKAR  |  Page "),
                    new TextRun({ children: [PageNumber.CURRENT] }),
                  ],
                }),
              ],
            }),
          },
          children: [
            new Paragraph({ text: title, heading: HeadingLevel.HEADING_1 }),
            ...ss.flatMap((s) => [
              new Paragraph({
                text: s.title,
                heading: HeadingLevel.HEADING_2,
                spacing: { before: 180, after: 120 },
              }),
              table(s.rows),
            ]),
          ],
        },
      ],
    }),
  );
}
async function excel(title: string, ss: Section[]) {
  const book = new ExcelJS.Workbook();
  book.creator = "AZKAR";
  ss.forEach((s, i) => {
    const sheet = book.addWorksheet(i + 1 + " " + s.title.slice(0, 25), {
      views: [{ state: "frozen", ySplit: 2 }],
    });
    sheet.addRow([title]);
    for (const row of s.rows) sheet.addRow(row);
    sheet.getRow(1).font = { bold: true, size: 14, color: { argb: "FF115E59" } };
    sheet.getRow(2).font = { bold: true, color: { argb: "FFFFFFFF" } };
    sheet.getRow(2).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF115E59" } };
    s.rows[0].forEach((_, j) => (sheet.getColumn(j + 1).width = j === 0 ? 30 : 45));
    sheet.eachRow((row) => (row.alignment = { wrapText: true, vertical: "top" }));
  });
  return Buffer.from(await book.xlsx.writeBuffer());
}
async function pdf(title: string, ss: Section[]) {
  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 48, bufferPages: true });
    const buffers: Buffer[] = [];
    doc.on("data", (b: Buffer) => buffers.push(b));
    doc.on("error", reject);
    doc.on("end", () => resolve(Buffer.concat(buffers)));
    const font =
      process.platform === "win32"
        ? "C:/Windows/Fonts/arial.ttf"
        : "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf";
    if (existsSync(font)) doc.font(font);
    doc
      .fontSize(19)
      .fillColor("#115e59")
      .text("AZKAR | " + title);
    for (const s of ss) {
      if (doc.y > 680) doc.addPage();
      doc.moveDown(0.5).fontSize(13).fillColor("#115e59").text(s.title);
      for (const row of s.rows) {
        if (doc.y > 700) doc.addPage();
        doc
          .fontSize(10)
          .fillColor("#17212b")
          .text(row.map((v) => v || "________").join(" | "), { lineGap: 2 })
          .moveDown(0.2);
      }
    }
    const pages = doc.bufferedPageRange();
    for (let i = pages.start; i < pages.start + pages.count; i++) {
      doc.switchToPage(i);
      const old = doc.page.margins.bottom;
      doc.page.margins.bottom = 0;
      doc
        .fontSize(8)
        .fillColor("#475569")
        .text("AZKAR | " + (i + 1) + "/" + pages.count, 48, 805, {
          width: 499,
          align: "center",
          lineBreak: false,
        });
      doc.page.margins.bottom = old;
    }
    doc.end();
  });
}
export async function generateTemplate(
  w: Workspace,
  mode: Mode,
  id: string,
  format: TemplateFormat,
) {
  const t = findTemplate(id);
  if (!t) throw Error("Unknown document");
  const ss = sections(w, mode, t);
  return format === "docx"
    ? word(t.title, ss)
    : format === "xlsx"
      ? excel(t.title, ss)
      : pdf(t.title, ss);
}
export async function generateTemplatePack(w: Workspace, mode: Mode) {
  const files: Record<string, Buffer> = {};
  for (const t of documentTemplates)
    files["document-studio/" + t.id + ".docx"] = await generateTemplate(w, mode, t.id, "docx");
  return files;
}

export async function generateControlledDocument(
  title: string,
  ss: Section[],
  format: TemplateFormat,
) {
  return format === "docx"
    ? word(title, ss)
    : format === "xlsx"
      ? excel(title, ss)
      : pdf(title, ss);
}
