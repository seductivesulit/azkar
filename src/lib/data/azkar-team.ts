import "server-only";
import { prisma } from "@/lib/db";
import { can } from "@/lib/domain/rbac";
import { randomUUID } from "node:crypto";
type Actor = { org: string; user: string; role: string };
type Task = {
  id: string;
  title: string;
  category: string;
  ownerId: string;
  createdBy: string;
  reviewerId: string;
  priority: string;
  dueDate: string;
  dependencyId: string;
  status: string;
  revision: number;
  evidenceId: string;
  evidenceNote: string;
  reviewNote: string;
  createdAt: string;
  updatedAt: string;
};
const categories = [
  "CAPA",
  "Document review",
  "Training",
  "Supplier review",
  "Material change",
  "Process change",
  "Internal audit",
  "Renewal",
  "Management review",
  "Regulatory review",
  "General",
];
const manager = (a: Actor) => can(a.role, "members:update");
const reviewer = (a: Actor) => can(a.role, "ncrs:verify") || can(a.role, "has:approve");
async function get(a: Actor, id: string) {
  return (
    await prisma.$queryRaw<
      Task[]
    >`SELECT * FROM "AzkarTeamTask" WHERE "org"=${a.org} AND "id"=${id}`
  )[0];
}
const visible = (a: Actor, t: Task) =>
  manager(a) || t.ownerId === a.user || t.reviewerId === a.user || t.createdBy === a.user;
export async function teamBoard(a: Actor) {
  const [all, members, documents] = await Promise.all([
    prisma.$queryRaw<
      Task[]
    >`SELECT * FROM "AzkarTeamTask" WHERE "org"=${a.org} ORDER BY "dueDate","createdAt" DESC LIMIT 1000`,
    prisma.users.findMany({
      where: { organizationId: a.org, isActive: true, deletedAt: null },
      select: { id: true, name: true, firstName: true, role: true, department: true },
    }),
    prisma.documents.findMany({
      where: {
        organizationId: a.org,
        deletedAt: null,
        archivedAt: null,
        isTemplate: { not: true },
      },
      select: { id: true, name: true, fileName: true, approvalStatus: true },
      take: 500,
    }),
  ]);
  return {
    tasks: all.filter((t) => visible(a, t)),
    members: members.map((m) => ({
      id: m.id,
      name: m.name || m.firstName || "Member",
      role: m.role,
      department: m.department,
    })),
    documents,
    actor: a.user,
    canAssign: manager(a),
    canReview: reviewer(a),
    categories,
  };
}
export async function teamHistory(a: Actor, id: string) {
  const t = await get(a, id);
  if (!t || !visible(a, t)) return null;
  return prisma.$queryRaw<
    { id: string; actorId: string; action: string; note: string; createdAt: string }[]
  >`SELECT "id","actorId","action","note","createdAt" FROM "AzkarTeamEvent" WHERE "org"=${a.org} AND "taskId"=${id} ORDER BY "createdAt" ASC LIMIT 500`;
}
const str = (v: unknown, max: number, required = true) => {
  if (typeof v !== "string" || v.length > max || (required && !v.trim()))
    throw Error("Invalid field");
  return v.trim();
};
export async function createTeamTask(a: Actor, b: Record<string, unknown>) {
  if (!manager(a)) throw Error("FORBIDDEN");
  const title = str(b.title, 240),
    category = str(b.category, 80),
    ownerId = str(b.ownerId, 80),
    reviewerId = str(b.reviewerId, 80),
    priority = str(b.priority, 20),
    dueDate = str(b.dueDate, 10),
    dependencyId = str(b.dependencyId ?? "", 80, false);
  if (
    !categories.includes(category) ||
    !["critical", "high", "normal", "low"].includes(priority) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dueDate) ||
    !Number.isFinite(Date.parse(dueDate)) ||
    new Date(dueDate).toISOString().slice(0, 10) !== dueDate ||
    ownerId === reviewerId
  )
    throw Error("Invalid task; assignee and reviewer must be different");
  const members = await prisma.users.findMany({
    where: {
      organizationId: a.org,
      isActive: true,
      deletedAt: null,
      id: { in: [ownerId, reviewerId] },
    },
    select: { id: true, role: true },
  });
  if (
    members.length !== 2 ||
    !members.some(
      (m) => m.id === reviewerId && (can(m.role, "ncrs:verify") || can(m.role, "has:approve")),
    )
  )
    throw Error("Select active organization members and an authorized reviewer");
  if (dependencyId && !(await get(a, dependencyId))) throw Error("Invalid dependency");
  const id = randomUUID(),
    now = new Date().toISOString();
  await prisma.$transaction(async (tx) => {
    const n =
      await tx.$executeRaw`INSERT INTO "AzkarTeamTask" ("id","org","title","category","ownerId","createdBy","reviewerId","priority","dueDate","dependencyId","status","revision","evidenceId","evidenceNote","reviewNote","createdAt","updatedAt") SELECT ${id},${a.org},${title},${category},${ownerId},${a.user},${reviewerId},${priority},${dueDate},${dependencyId},'open',0,'','','',${now},${now} WHERE (SELECT COUNT(*) FROM "AzkarTeamTask" WHERE "org"=${a.org})<1000`;
    if (n !== 1) throw Error("Task limit reached");
    await tx.$executeRaw`INSERT INTO "AzkarTeamEvent" VALUES (${randomUUID()},${a.org},${id},${a.user},'assigned',${title},${now})`;
  });
  return get(a, id);
}
export async function changeTeamTask(a: Actor, id: string, b: Record<string, unknown>) {
  const t = await get(a, id);
  if (!t || !visible(a, t)) return null;
  const action = str(b.action, 30),
    note = str(b.note ?? "", 4000, false),
    now = new Date().toISOString();
  if (action === "comment") {
    if (!note) throw Error("Enter a comment");
    await prisma.$executeRaw`INSERT INTO "AzkarTeamEvent" VALUES (${randomUUID()},${a.org},${id},${a.user},'comment',${note},${now})`;
    return t;
  }
  if (b.revision !== t.revision) throw Error("CONFLICT");
  let status = t.status,
    evidenceId = t.evidenceId,
    evidenceNote = t.evidenceNote,
    reviewNote = t.reviewNote;
  if (action === "submit") {
    if (t.ownerId !== a.user || !["open", "changes-required"].includes(t.status))
      throw Error("FORBIDDEN");
    evidenceId = str(b.evidenceId, 80);
    evidenceNote = str(b.evidenceNote, 4000);
    const doc = await prisma.documents.findFirst({
      where: { id: evidenceId, organizationId: a.org, deletedAt: null, archivedAt: null },
      select: { id: true, fileUrl: true, filePath: true, isTemplate: true },
    });
    if (!doc || doc.isTemplate || !(doc.fileUrl || doc.filePath))
      throw Error("Select an actual supporting document from this organization");
    if (t.dependencyId && (await get(a, t.dependencyId))?.status !== "approved")
      throw Error("Resolve the prerequisite before submission");
    status = "submitted";
    reviewNote = "";
  } else if (action === "approve" || action === "reject") {
    if (t.reviewerId !== a.user || t.ownerId === a.user || !reviewer(a) || t.status !== "submitted")
      throw Error("FORBIDDEN");
    reviewNote = str(b.note, 4000);
    if (action === "approve") {
      const doc = await prisma.documents.findFirst({
        where: {
          id: evidenceId,
          organizationId: a.org,
          deletedAt: null,
          archivedAt: null,
          approvalStatus: "APPROVED",
          approvedAt: { not: null },
        },
        select: { id: true, fileUrl: true, filePath: true, expiresAt: true, isTemplate: true },
      });
      if (
        !doc ||
        doc.isTemplate ||
        !(doc.fileUrl || doc.filePath) ||
        (doc.expiresAt && doc.expiresAt < new Date())
      )
        throw Error("Evidence document must be approved, current and available");
    }
    status = action === "approve" ? "approved" : "changes-required";
  } else if (action === "reopen") {
    if (!manager(a) || t.status !== "approved") throw Error("FORBIDDEN");
    reviewNote = str(b.note, 4000);
    status = "open";
  } else throw Error("Unknown action");
  const next = t.revision + 1;
  await prisma.$transaction(async (tx) => {
    const n =
      await tx.$executeRaw`UPDATE "AzkarTeamTask" SET "status"=${status},"evidenceId"=${evidenceId},"evidenceNote"=${evidenceNote},"reviewNote"=${reviewNote},"revision"=${next},"updatedAt"=${now} WHERE "org"=${a.org} AND "id"=${id} AND "revision"=${t.revision}`;
    if (n !== 1) throw Error("CONFLICT");
    await tx.$executeRaw`INSERT INTO "AzkarTeamEvent" VALUES (${randomUUID()},${a.org},${id},${a.user},${action},${action === "submit" ? evidenceNote : reviewNote},${now})`;
  });
  return get(a, id);
}
export async function maintenance(a: Actor) {
  const today = new Date(),
    horizon = new Date(today.getTime() + 90 * 86400000);
  const [certs, docs, suppliers, materials, audits, ncrs] = await Promise.all([
    prisma.certificates.findMany({
      where: { organizationId: a.org, archivedAt: null, expiresAt: { lte: horizon } },
      select: { id: true, number: true, expiresAt: true, status: true },
    }),
    prisma.documents.findMany({
      where: {
        organizationId: a.org,
        archivedAt: null,
        deletedAt: null,
        expiresAt: { lte: horizon },
      },
      select: { id: true, name: true, expiresAt: true, approvalStatus: true },
    }),
    prisma.suppliers.findMany({
      where: { organizationId: a.org, archivedAt: null, nextEvaluationDate: { lte: horizon } },
      select: { id: true, name: true, nextEvaluationDate: true, approvalStatus: true },
    }),
    prisma.rawMaterial.findMany({
      where: {
        organizationId: a.org,
        archivedAt: null,
        OR: [{ halalCertExpiresAt: { lte: horizon } }, { lastValidatedAt: null }],
      },
      select: {
        id: true,
        name: true,
        halalCertExpiresAt: true,
        halalStatus: true,
        lastValidatedAt: true,
      },
    }),
    prisma.audits.findMany({
      where: {
        organizationId: a.org,
        archivedAt: null,
        status: { in: ["PLANNED", "SCHEDULED", "IN_PROGRESS"] },
        scheduledDate: { lte: horizon },
      },
      select: { id: true, title: true, scheduledDate: true, status: true },
    }),
    prisma.ncrs.findMany({
      where: {
        organizationId: a.org,
        archivedAt: null,
        status: { in: ["OPEN", "IN_PROGRESS", "RESOLVED"] },
      },
      select: { id: true, title: true, dueDate: true, status: true, severity: true },
    }),
  ]);
  const item = (
    kind: string,
    id: string,
    title: string | null | undefined,
    due: Date | null,
    status: string | null,
    href: string,
  ) => ({
    kind,
    id,
    title: title || "Unnamed record",
    due: due?.toISOString().slice(0, 10) ?? "",
    status: status ?? "Unverified",
    href,
  });
  return [
    ...certs.map((x) =>
      item("Certificate renewal", x.id, x.number, x.expiresAt, x.status, "/certificates"),
    ),
    ...docs.map((x) =>
      item("Document review", x.id, x.name, x.expiresAt, x.approvalStatus, "/documents"),
    ),
    ...suppliers.map((x) =>
      item(
        "Supplier reassessment",
        x.id,
        x.name,
        x.nextEvaluationDate,
        x.approvalStatus,
        "/suppliers",
      ),
    ),
    ...materials.map((x) =>
      item(
        "Material verification",
        x.id,
        x.name,
        x.halalCertExpiresAt,
        x.halalStatus,
        "/raw-materials",
      ),
    ),
    ...audits.map((x) =>
      item("Scheduled audit", x.id, x.title, x.scheduledDate, x.status, "/audits"),
    ),
    ...ncrs.map((x) =>
      item("Corrective action", x.id, x.title, x.dueDate, x.severity + " / " + x.status, "/ncrs"),
    ),
  ].sort((a, b) => (a.due || "0000").localeCompare(b.due || "0000"));
}
