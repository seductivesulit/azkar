import "server-only";
import { prisma } from "@/lib/db";
import { createHash, randomUUID } from "node:crypto";
import { can } from "@/lib/domain/rbac";
import { caseScope } from "./preparation-cases";
import { loadPreparation } from "./preparation";
import { listEvidence, readEvidence } from "./preparation-evidence";
import { evaluate, type Workspace } from "@/lib/domain/preparation";
import {
  decisionAllowed,
  reviewRows,
  reviewProgress,
  type ReviewDecision,
  type ReviewFile,
} from "@/lib/domain/azkar-evidence-review";
type Actor = { org: string; user: string; role: string };
type Review = {
  id: string;
  ownerId: string;
  reviewerId: string;
  scope: string;
  revision: number;
  fingerprint: string;
  payload: string;
  decisions: string;
  version: number;
  createdAt: string;
  updatedAt: string;
};
type Snapshot = { workspace: Workspace; files: ReviewFile[] };
const digest = (s: Snapshot) =>
  createHash("sha256")
    .update(
      JSON.stringify({
        workspace: s.workspace,
        files: [...s.files].sort((a, b) => a.id.localeCompare(b.id)),
      }),
    )
    .digest("hex");
const permitted = (role: string | null | undefined) =>
  can(role, "ncrs:verify") || can(role, "has:approve");
async function snapshot(org: string, user: string, scope: string): Promise<Snapshot> {
  const [workspace, files] = await Promise.all([
    loadPreparation(org, user, scope),
    listEvidence(org, user, scope),
  ]);
  return { workspace, files };
}
async function get(a: Actor, id: string) {
  return (
    await prisma.$queryRaw<
      Review[]
    >`SELECT "id","ownerId","reviewerId","scope","revision","fingerprint","payload","decisions","version","createdAt","updatedAt" FROM "AzkarEvidenceReview" WHERE "org"=${a.org} AND "id"=${id} AND ("ownerId"=${a.user} OR "reviewerId"=${a.user})`
  )[0];
}
async function details(a: Actor, r: Review) {
  const s = JSON.parse(r.payload) as Snapshot,
    decisions = JSON.parse(r.decisions) as Record<string, ReviewDecision>,
    rows = reviewRows(s.workspace, s.files),
    current = digest(await snapshot(a.org, r.ownerId, r.scope)) === r.fingerprint,
    progress = reviewProgress(rows, decisions, evaluate(s.workspace).profileComplete, current);
  return {
    id: r.id,
    ownerId: r.ownerId,
    reviewerId: r.reviewerId,
    scope: r.scope,
    revision: r.revision,
    version: r.version,
    applicant: s.workspace.applicant,
    premises: s.workspace.premises,
    scheme: s.workspace.scheme,
    current,
    progress,
    canDecide: current && a.user === r.reviewerId && a.user !== r.ownerId && permitted(a.role),
    rows,
    decisions,
    createdAt: r.createdAt,
  };
}
export async function listReviews(a: Actor) {
  const [records, members] = await Promise.all([
    prisma.$queryRaw<
      Review[]
    >`SELECT "id","ownerId","reviewerId","scope","revision","fingerprint","payload","decisions","version","createdAt","updatedAt" FROM "AzkarEvidenceReview" WHERE "org"=${a.org} AND ("ownerId"=${a.user} OR "reviewerId"=${a.user}) ORDER BY "updatedAt" DESC LIMIT 100`,
    prisma.users.findMany({
      where: { organizationId: a.org, isActive: true, deletedAt: null },
      select: { id: true, name: true, firstName: true, role: true },
    }),
  ]);
  return {
    actor: a.user,
    reviewers: members
      .filter((m) => m.id !== a.user && permitted(m.role))
      .map((m) => ({ id: m.id, name: m.name || m.firstName || "Reviewer", role: m.role })),
    reviews: await Promise.all(
      records.map(async (r) => {
        const { rows, decisions, ...rest } = await details(a, r);
        void rows;
        void decisions;
        return rest;
      }),
    ),
  };
}
export async function createReview(a: Actor, b: Record<string, unknown>) {
  if (typeof b.reviewerId !== "string" || b.reviewerId === a.user || typeof b.caseId !== "string")
    throw Error("Select an independent reviewer and application");
  const scope = await caseScope(a.org, a.user, "application", b.caseId);
  if (!scope) throw Error("Application not found");
  const reviewer = await prisma.users.findFirst({
    where: { id: b.reviewerId, organizationId: a.org, isActive: true, deletedAt: null },
    select: { role: true },
  });
  if (!reviewer || !permitted(reviewer.role)) throw Error("Reviewer is not authorized");
  const s = await snapshot(a.org, a.user, scope);
  if (s.workspace.revision < 1 || !s.workspace.scheme)
    throw Error("Save an application assessment first");
  if (b.revision !== s.workspace.revision) throw Error("Assessment changed; reload");
  const fingerprint = digest(s),
    id = randomUUID(),
    now = new Date().toISOString();
  const n =
    await prisma.$executeRaw`INSERT INTO "AzkarEvidenceReview" ("id","org","ownerId","reviewerId","scope","revision","fingerprint","payload","decisions","version","createdAt","updatedAt") SELECT ${id},${a.org},${a.user},${b.reviewerId},${scope},${s.workspace.revision},${fingerprint},${JSON.stringify(s)},'{}',0,${now},${now} WHERE (SELECT COUNT(*) FROM "AzkarEvidenceReview" WHERE "org"=${a.org} AND "ownerId"=${a.user})<200 ON CONFLICT("org","ownerId","scope","fingerprint","reviewerId") DO NOTHING`;
  if (n !== 1) throw Error("This exact version is already assigned or review limit reached");
  return { id };
}
export async function openReview(a: Actor, id: string) {
  const r = await get(a, id);
  return r ? details(a, r) : null;
}
export async function reviewFile(a: Actor, id: string, fileId: string) {
  const r = await get(a, id);
  if (!r) return null;
  const s = JSON.parse(r.payload) as Snapshot;
  if (digest(await snapshot(a.org, r.ownerId, r.scope)) !== r.fingerprint) return null;
  const meta = s.files.find((f) => f.id === fileId);
  if (!meta) return null;
  const file = (await readEvidence(a.org, r.ownerId, r.scope)).find((f) => f.id === fileId);
  if (!file || createHash("sha256").update(file.content).digest("hex") !== meta.sha256) return null;
  return file;
}
export async function decideReview(a: Actor, id: string, b: Record<string, unknown>) {
  const r = await get(a, id);
  if (!r) return null;
  if (r.reviewerId !== a.user || r.ownerId === a.user || !permitted(a.role))
    throw Error("FORBIDDEN");
  const d = await details(a, r);
  if (!d.current || b.version !== r.version) throw Error("CONFLICT");
  const row = d.rows.find((x) => x.id === b.requirementId);
  if (
    !row ||
    !["accepted", "excluded", "changes-required"].includes(String(b.status)) ||
    typeof b.note !== "string" ||
    !b.note.trim() ||
    b.note.length > 4000
  )
    throw Error("Invalid review decision");
  const status = b.status as ReviewDecision["status"];
  if (!decisionAllowed(row, status))
    throw Error(
      "Acceptance requires an evidence reference, source and attached evidence; exclusion requires a source and rationale.",
    );
  const now = new Date().toISOString(),
    decisions = { ...d.decisions, [row.id]: { status, note: b.note.trim(), decidedAt: now } },
    note = b.note.trim();
  await prisma.$transaction(async (tx) => {
    const n =
      await tx.$executeRaw`UPDATE "AzkarEvidenceReview" SET "decisions"=${JSON.stringify(decisions)},"version"=${r.version + 1},"updatedAt"=${now} WHERE "org"=${a.org} AND "id"=${id} AND "version"=${r.version}`;
    if (n !== 1) throw Error("CONFLICT");
    await tx.$executeRaw`INSERT INTO "AzkarEvidenceReviewEvent" VALUES (${randomUUID()},${a.org},${id},${a.user},${row.id},${status},${note},${now})`;
  });
  return openReview(a, id);
}
export async function reviewSummary(org: string, user: string, scope: string) {
  const rows = await prisma.$queryRaw<
    Review[]
  >`SELECT "id","ownerId","reviewerId","scope","revision","fingerprint","payload","decisions","version","createdAt","updatedAt" FROM "AzkarEvidenceReview" WHERE "org"=${org} AND "ownerId"=${user} AND "scope"=${scope} ORDER BY "updatedAt" DESC LIMIT 20`;
  if (!rows.length) return null;
  const current = await snapshot(org, user, scope),
    fingerprint = digest(current),
    r = rows.find((r) => r.fingerprint === fingerprint) ?? rows[0];
  const s = JSON.parse(r.payload) as Snapshot;
  return {
    id: r.id,
    revision: r.revision,
    current: r.fingerprint === fingerprint,
    ...reviewProgress(
      reviewRows(s.workspace, s.files),
      JSON.parse(r.decisions),
      evaluate(s.workspace).profileComplete,
      r.fingerprint === fingerprint,
    ),
  };
}
