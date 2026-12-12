import "server-only";
import { prisma } from "@/lib/db";
import { randomUUID, createHash } from "node:crypto";
import { can } from "@/lib/domain/rbac";
import { findTemplate } from "@/lib/domain/azkar-document-templates";
import { caseScope, listCases } from "./preparation-cases";
import { loadPreparation } from "./preparation";
import { listEvidence, readEvidence, type EvidenceMeta } from "./preparation-evidence";
type Actor = { org: string; user: string; role: string };
type Content = {
  title: string;
  applicant: string;
  premises: string;
  source: string;
  rows: string[][];
  files: EvidenceMeta[];
  approval: { by: string; at: string; note: string } | null;
};
type RecordRow = {
  id: string;
  org: string;
  ownerId: string;
  reviewerId: string;
  scope: string;
  templateId: string;
  state: string;
  revision: number;
  version: number;
  payload: string;
  updatedAt: string;
};
type Version = {
  version: number;
  revision: number;
  state: string;
  payload: string;
  actorId: string;
  note: string;
  createdAt: string;
};
const reviewer = (role: string | null | undefined) =>
  can(role, "has:approve") || can(role, "ncrs:verify");
const clean = (x: unknown, n: number) => (typeof x === "string" && x.length <= n ? x.trim() : "");
async function get(a: Actor, id: string) {
  return (
    await prisma.$queryRaw<
      RecordRow[]
    >`SELECT * FROM "AzkarControlledDocument" WHERE "org"=${a.org} AND "id"=${id} AND ("ownerId"=${a.user} OR "reviewerId"=${a.user})`
  )[0];
}
async function current(r: RecordRow, c: Content) {
  const fs = await listEvidence(r.org, r.ownerId, r.scope);
  return c.files.every((f) => fs.some((x) => x.id === f.id && x.sha256 === f.sha256));
}
async function view(a: Actor, r: RecordRow) {
  const c = JSON.parse(r.payload) as Content;
  return {
    id: r.id,
    ownerId: r.ownerId,
    reviewerId: r.reviewerId,
    templateId: r.templateId,
    state: r.state,
    revision: r.revision,
    version: r.version,
    updatedAt: r.updatedAt,
    content: c,
    evidenceCurrent: await current(r, c),
    canEdit: a.user === r.ownerId && can(a.role, "documents:update"),
    canReview: a.user === r.reviewerId && a.user !== r.ownerId && reviewer(a.role),
    availableFiles: a.user === r.ownerId ? await listEvidence(a.org, a.user, r.scope) : [],
  };
}
export async function documentDesk(a: Actor) {
  const [rs, members, cases] = await Promise.all([
    prisma.$queryRaw<
      RecordRow[]
    >`SELECT * FROM "AzkarControlledDocument" WHERE "org"=${a.org} AND ("ownerId"=${a.user} OR "reviewerId"=${a.user}) ORDER BY "updatedAt" DESC LIMIT 200`,
    prisma.users.findMany({
      where: { organizationId: a.org, isActive: true, deletedAt: null },
      select: { id: true, name: true, firstName: true, role: true },
    }),
    listCases(a.org, a.user, "application"),
  ]);
  return {
    actor: a.user,
    canCreate: can(a.role, "documents:create"),
    cases: [{ id: "default", title: "Default application" }, ...cases],
    reviewers: members
      .filter((m) => m.id !== a.user && reviewer(m.role))
      .map((m) => ({ id: m.id, name: m.name || m.firstName || "Reviewer" })),
    documents: await Promise.all(rs.map((r) => view(a, r))),
  };
}
export async function openDocument(a: Actor, id: string) {
  const r = await get(a, id);
  if (!r) return null;
  const history = await prisma.$queryRaw<
    Version[]
  >`SELECT "version","revision","state","payload","actorId","note","createdAt" FROM "AzkarControlledDocumentVersion" WHERE "docId"=${id} ORDER BY "version" DESC LIMIT 500`;
  return {
    ...(await view(a, r)),
    history: history.map(({ payload, ...v }) => ({
      ...v,
      content: JSON.parse(payload) as Content,
    })),
  };
}
export async function createDocument(a: Actor, b: Record<string, unknown>) {
  if (!can(a.role, "documents:create")) throw Error("FORBIDDEN");
  const t = findTemplate(String(b.templateId)),
    scope = await caseScope(a.org, a.user, "application", String(b.caseId ?? "default"));
  if (!t || !scope || typeof b.reviewerId !== "string" || b.reviewerId === a.user)
    throw Error("Select a template, application and independent reviewer");
  const m = await prisma.users.findFirst({
    where: { id: b.reviewerId, organizationId: a.org, isActive: true, deletedAt: null },
    select: { role: true },
  });
  if (!m || !reviewer(m.role)) throw Error("Reviewer not authorized");
  const w = await loadPreparation(a.org, a.user, scope),
    id = randomUUID(),
    now = new Date().toISOString(),
    c: Content = {
      title: t.title,
      applicant: w.applicant,
      premises: w.premises,
      source: "",
      rows: [t.columns.map(() => ""), t.columns.map(() => "")],
      files: [],
      approval: null,
    },
    payload = JSON.stringify(c);
  await prisma.$transaction(async (tx) => {
    const n =
      await tx.$executeRaw`INSERT INTO "AzkarControlledDocument" VALUES (${id},${a.org},${a.user},${b.reviewerId as string},${scope},${t.id},'draft',1,0,${payload},${now})`;
    if (n !== 1) throw Error("Create failed");
    await tx.$executeRaw`INSERT INTO "AzkarControlledDocumentVersion" VALUES (${id},0,1,'draft',${payload},${a.user},'Created',${now})`;
  });
  return openDocument(a, id);
}
export async function changeDocument(a: Actor, id: string, b: Record<string, unknown>) {
  const r = await get(a, id);
  if (!r) return null;
  if (b.version !== r.version) throw Error("CONFLICT");
  const c = JSON.parse(r.payload) as Content,
    t = findTemplate(r.templateId);
  if (!t) throw Error("Template unavailable");
  const owner = a.user === r.ownerId && can(a.role, "documents:update"),
    review = a.user === r.reviewerId && a.user !== r.ownerId && reviewer(a.role),
    action = String(b.action),
    now = new Date().toISOString();
  let state = r.state,
    revision = r.revision,
    note = clean(b.note, 4000);
  if (action === "save") {
    if (!owner) throw Error("FORBIDDEN");
    if (!["draft", "changes-required"].includes(state))
      throw Error("Only working drafts can be edited");
    const title = clean(b.title, 200),
      source = clean(b.source, 4000);
    if (
      !title ||
      !Array.isArray(b.rows) ||
      b.rows.length > 200 ||
      !b.rows.every(
        (row) =>
          Array.isArray(row) &&
          row.length === t.columns.length &&
          row.every((x) => typeof x === "string" && x.length <= 4000),
      ) ||
      !Array.isArray(b.fileIds) ||
      b.fileIds.length > 100 ||
      !b.fileIds.every((x) => typeof x === "string")
    )
      throw Error("Invalid document fields");
    const fs = await listEvidence(a.org, a.user, r.scope),
      ids = [...new Set(b.fileIds as string[])];
    if (ids.some((x) => !fs.some((f) => f.id === x)))
      throw Error("Evidence not found in application");
    c.title = title;
    c.applicant = clean(b.applicant, 300);
    c.premises = clean(b.premises, 300);
    c.source = source;
    c.rows = b.rows as string[][];
    c.files = fs.filter((f) => ids.includes(f.id));
    c.approval = null;
    state = "draft";
    note = note || "Saved draft";
  } else if (action === "submit") {
    if (!owner) throw Error("FORBIDDEN");
    if (
      !["draft", "changes-required"].includes(state) ||
      !c.applicant ||
      !c.source ||
      !c.rows.some((row) => row.some((v) => v.trim())) ||
      !c.files.length ||
      !(await current(r, c))
    )
      throw Error(
        "Complete applicant, source, working records and current evidence before submission",
      );
    state = "submitted";
    note = note || "Submitted for review";
  } else if (action === "approve" || action === "return") {
    if (!review) throw Error("FORBIDDEN");
    if (state !== "submitted" || !note)
      throw Error("Review requires submitted document and decision note");
    if (action === "approve") {
      if (!(await current(r, c))) throw Error("Evidence changed; return document for revision");
      state = "approved";
      c.approval = { by: a.user, at: now, note };
    } else {
      state = "changes-required";
      c.approval = null;
    }
  } else if (action === "publish") {
    if (!owner) throw Error("FORBIDDEN");
    if (state !== "approved" || !c.approval || !(await current(r, c)))
      throw Error("Current independent approval required");
    state = "published";
    note = note || "Issued controlled document";
  } else if (action === "revise") {
    if (!owner) throw Error("FORBIDDEN");
    if (!["approved", "published"].includes(state) || !note)
      throw Error("Revision requires approved or published document and reason");
    revision++;
    state = "draft";
    c.approval = null;
  } else if (action === "archive") {
    if (!owner) throw Error("FORBIDDEN");
    if (state !== "published" || !note)
      throw Error("Archive requires published document and reason");
    state = "archived";
  } else throw Error("Unknown action");
  const payload = JSON.stringify(c),
    version = r.version + 1;
  await prisma.$transaction(async (tx) => {
    const n =
      await tx.$executeRaw`UPDATE "AzkarControlledDocument" SET "state"=${state},"revision"=${revision},"version"=${version},"payload"=${payload},"updatedAt"=${now} WHERE "id"=${id} AND "org"=${a.org} AND "version"=${r.version}`;
    if (n !== 1) throw Error("CONFLICT");
    await tx.$executeRaw`INSERT INTO "AzkarControlledDocumentVersion" VALUES (${id},${version},${revision},${state},${payload},${a.user},${note},${now})`;
  });
  return openDocument(a, id);
}
export async function documentEvidence(a: Actor, id: string, fileId: string) {
  const r = await get(a, id);
  if (!r) return null;
  const c = JSON.parse(r.payload) as Content,
    f = c.files.find((f) => f.id === fileId);
  if (!f) return null;
  const file = (await readEvidence(r.org, r.ownerId, r.scope)).find((x) => x.id === fileId);
  return file && createHash("sha256").update(file.content).digest("hex") === f.sha256 ? file : null;
}
export async function documentExport(a: Actor, id: string, version: number | null) {
  const r = await get(a, id);
  if (!r) return null;
  if (a.user !== r.ownerId || !can(a.role, "compliance:export")) throw Error("FORBIDDEN");
  const v =
    version === null
      ? { ...r, createdAt: r.updatedAt }
      : (
          await prisma.$queryRaw<
            Version[]
          >`SELECT * FROM "AzkarControlledDocumentVersion" WHERE "docId"=${id} AND "version"=${version}`
        )[0];
  if (!v) return null;
  const c = JSON.parse(v.payload) as Content,
    t = findTemplate(r.templateId);
  if (!t) return null;
  const valid = await current(r, c);
  return {
    title: c.title,
    sections: [
      {
        title: "Document control",
        rows: [
          ["Field", "Value"],
          ["Document ID", id],
          ["Revision", String(v.revision)],
          ["Record version", String(v.version)],
          ["Status", v.state],
          ["Historical version", v.version === r.version ? "No" : "Yes"],
          ["Applicant", c.applicant],
          ["Premises", c.premises],
          ["Source reference", c.source],
          ["Prepared by user ID", r.ownerId],
          ["Reviewer user ID", r.reviewerId],
          ["Approved by", c.approval?.by ?? ""],
          ["Approved at", c.approval?.at ?? ""],
          ["Review decision", c.approval?.note ?? ""],
          [
            "Evidence availability",
            valid ? "Referenced files unchanged" : "Referenced evidence changed or missing",
          ],
        ],
      },
      { title: "Controlled working record", rows: [t.columns, ...c.rows] },
      {
        title: "Evidence register",
        rows: [["Name", "SHA-256"], ...c.files.map((f) => [f.name, f.sha256])],
      },
    ],
  };
}
