import "server-only";
import { prisma } from "@/lib/db";
import { createHash, randomUUID } from "node:crypto";
import {
  curricula,
  publicCurriculum,
  gradeCurriculum,
  curriculumVersion,
  practicalRubric,
} from "@/lib/domain/azkar-curriculum";
import { sources } from "./azkar-knowledge";
import { loadCourse, learningProgress } from "./azkar-learning";
import { can } from "@/lib/domain/rbac";
type Actor = { org: string; user: string; role: string };
type Attempt = {
  id: string;
  courseId: string;
  version: string;
  sha256: string;
  score: number;
  passed: number;
  result: string;
  createdAt: string;
};
type Practical = {
  id: string;
  courseId: string;
  version: string;
  sha256: string;
  learnerId: string;
  reviewerId: string;
  documentId: string;
  note: string;
  state: string;
  marks: string;
  reviewNote: string;
  createdAt: string;
  updatedAt: string;
};
const reviewer = (role: string | null | undefined) =>
  can(role, "training_plans:approve") || can(role, "ncrs:verify") || can(role, "has:approve");
const stamp = (id: string) =>
  createHash("sha256")
    .update(JSON.stringify(curricula.find((c) => c.id === id)))
    .digest("hex");
const sourceVersion = async (id: string) => {
  const s = (await sources()).find((s) => s.id === id && s.kind === "training");
  if (!s) throw Error("Local learning material unavailable");
  return s;
};
async function examCurrent(a: Actor, id: string) {
  const s = await sourceVersion(id);
  return (
    await prisma.$queryRaw<
      Attempt[]
    >`SELECT "id","courseId","version","sha256","score","passed","result","createdAt" FROM "AzkarCourseExam" WHERE "org"=${a.org} AND "userId"=${a.user} AND "courseId"=${id} AND "version"=${curriculumVersion + ":" + stamp(id)} AND "sha256"=${s.sha256} AND "passed"=1 ORDER BY "createdAt" DESC LIMIT 1`
  )[0];
}
export async function curriculumDesk(a: Actor) {
  const [src, attempts, practicals, members, docs, progress] = await Promise.all([
    sources(),
    prisma.$queryRaw<
      Attempt[]
    >`SELECT "id","courseId","version","sha256","score","passed","result","createdAt" FROM "AzkarCourseExam" WHERE "org"=${a.org} AND "userId"=${a.user} ORDER BY "createdAt" DESC LIMIT 200`,
    prisma.$queryRaw<
      Practical[]
    >`SELECT "id","courseId","version","sha256","learnerId","reviewerId","documentId","note","state","marks","reviewNote","createdAt","updatedAt" FROM "AzkarCoursePractical" WHERE "org"=${a.org} AND ("learnerId"=${a.user} OR "reviewerId"=${a.user}) ORDER BY "updatedAt" DESC LIMIT 200`,
    prisma.users.findMany({
      where: { organizationId: a.org, isActive: true, deletedAt: null },
      select: { id: true, name: true, firstName: true, role: true },
    }),
    prisma.documents.findMany({
      where: {
        organizationId: a.org,
        deletedAt: null,
        archivedAt: null,
        isTemplate: { not: true },
      },
      select: { id: true, name: true, fileUrl: true, filePath: true, approvalStatus: true },
      take: 500,
    }),
    learningProgress(a.org, a.user),
  ]);
  const courses = await Promise.all(
    curricula.map(async (c) => {
      const s = src.find((s) => s.id === c.id && s.kind === "training"),
        version = curriculumVersion + ":" + stamp(c.id),
        course = s ? await loadCourse(c.id) : null,
        read =
          course?.units.filter((u) =>
            progress.some((p) => p.courseId === c.id && p.unitId === u.id),
          ).length ?? 0;
      const current = attempts.find(
        (x) =>
          x.courseId === c.id && x.sha256 === s?.sha256 && x.version === version && x.passed === 1,
      );
      const practical = practicals.find(
        (x) =>
          x.courseId === c.id &&
          x.learnerId === a.user &&
          x.sha256 === s?.sha256 &&
          x.version === version &&
          x.state === "passed",
      );
      return {
        ...publicCurriculum(c.id)!,
        available: !!s,
        read,
        unitsTotal: course?.units.length ?? 0,
        examPassed: !!current,
        examScore: current?.score ?? null,
        practicalPassed: !!practical,
        competency: !!current && !!practical && !!course && read === course.units.length,
      };
    }),
  );
  return {
    actor: a.user,
    courses,
    practicals: practicals.map((p) => ({
      ...p,
      marks: JSON.parse(p.marks),
      canReview: p.reviewerId === a.user && p.learnerId !== a.user && reviewer(a.role),
    })),
    reviewers: members
      .filter((m) => m.id !== a.user && reviewer(m.role))
      .map((m) => ({ id: m.id, name: m.name || m.firstName || "Reviewer" })),
    documents: docs
      .filter((d) => d.fileUrl || d.filePath)
      .map((d) => ({ id: d.id, name: d.name, status: d.approvalStatus })),
  };
}
export async function curriculumAction(a: Actor, b: Record<string, unknown>) {
  const id = String(b.courseId ?? ""),
    c = curricula.find((c) => c.id === id);
  if (!c) throw Error("Unknown course");
  const s = await sourceVersion(id),
    version = curriculumVersion + ":" + stamp(id),
    now = new Date().toISOString();
  if (b.action === "exam") {
    const course = await loadCourse(id),
      p = await learningProgress(a.org, a.user);
    if (
      !course ||
      !course.units.length ||
      !course.units.every((u) => p.some((x) => x.courseId === id && x.unitId === u.id))
    )
      throw Error("Read all course units before assessment");
    const result = gradeCurriculum(id, b.answers),
      attempt = randomUUID();
    const n =
      await prisma.$executeRaw`INSERT INTO "AzkarCourseExam" SELECT ${attempt},${a.org},${a.user},${id},${version},${s.sha256},${result.score},${result.passed ? 1 : 0},${JSON.stringify(result)},${now} WHERE (SELECT COUNT(*) FROM "AzkarCourseExam" WHERE "org"=${a.org} AND "userId"=${a.user} AND "courseId"=${id})<100`;
    if (n !== 1) throw Error("Assessment attempt limit reached");
    return result;
  }
  if (b.action === "submit") {
    if (!(await examCurrent(a, id))) throw Error("Pass the current knowledge assessment first");
    if (
      typeof b.reviewerId !== "string" ||
      b.reviewerId === a.user ||
      typeof b.documentId !== "string" ||
      typeof b.note !== "string" ||
      !b.note.trim() ||
      b.note.length > 4000
    )
      throw Error("Choose independent reviewer, practical evidence and note");
    const r = await prisma.users.findFirst({
        where: { organizationId: a.org, id: b.reviewerId, isActive: true, deletedAt: null },
        select: { role: true },
      }),
      doc = await prisma.documents.findFirst({
        where: {
          organizationId: a.org,
          id: b.documentId,
          deletedAt: null,
          archivedAt: null,
          isTemplate: { not: true },
        },
        select: { filePath: true, fileUrl: true },
      });
    if (!r || !reviewer(r.role) || !doc || !(doc.fileUrl || doc.filePath))
      throw Error("Reviewer or evidence unavailable");
    const practicalId = randomUUID();
    const n =
      await prisma.$executeRaw`INSERT INTO "AzkarCoursePractical" SELECT ${practicalId},${a.org},${a.user},${b.reviewerId},${id},${version},${s.sha256},${b.documentId},${b.note.trim()},'submitted','{}','',${now},${now} WHERE (SELECT COUNT(*) FROM "AzkarCoursePractical" WHERE "org"=${a.org} AND "learnerId"=${a.user} AND "courseId"=${id})<100`;
    if (n !== 1) throw Error("Practical attempt limit reached");
    return { id: practicalId };
  }
  if (b.action === "review") {
    const rows = await prisma.$queryRaw<
      Practical[]
    >`SELECT * FROM "AzkarCoursePractical" WHERE "org"=${a.org} AND "id"=${String(b.id)} AND "courseId"=${id} AND "reviewerId"=${a.user} AND "state"='submitted'`;
    const r = rows[0];
    if (!r || r.learnerId === a.user || !reviewer(a.role)) throw Error("FORBIDDEN");
    if (r.version !== version || r.sha256 !== s.sha256)
      throw Error("Course version changed; resubmit");
    if (
      !b.marks ||
      typeof b.marks !== "object" ||
      typeof b.note !== "string" ||
      !b.note.trim() ||
      b.note.length > 4000
    )
      throw Error("Record rubric and rationale");
    const marks = b.marks as Record<string, unknown>;
    if (
      Object.keys(marks).length !== practicalRubric.length ||
      !practicalRubric.every(
        (x) =>
          Number.isInteger(marks[x.id]) &&
          Number(marks[x.id]) >= 0 &&
          Number(marks[x.id]) <= x.weight,
      )
    )
      throw Error("Invalid rubric marks");
    const doc = await prisma.documents.findFirst({
      where: {
        organizationId: a.org,
        id: r.documentId,
        deletedAt: null,
        archivedAt: null,
        isTemplate: { not: true },
      },
      select: {
        fileUrl: true,
        filePath: true,
        approvalStatus: true,
        approvedAt: true,
        expiresAt: true,
      },
    });
    if (
      !doc ||
      !(doc.fileUrl || doc.filePath) ||
      doc.approvalStatus !== "APPROVED" ||
      !doc.approvedAt ||
      (doc.expiresAt && doc.expiresAt < new Date())
    )
      throw Error("Review requires current approved evidence");
    const score = practicalRubric.reduce((n, x) => n + Number(marks[x.id]), 0),
      passed = score >= 80 && Number(marks.evidence) >= 20 && Number(marks.controls) >= 20;
    const count =
      await prisma.$executeRaw`UPDATE "AzkarCoursePractical" SET "marks"=${JSON.stringify(marks)},"reviewNote"=${b.note.trim()},"state"=${passed ? "passed" : "changes-required"},"updatedAt"=${now} WHERE "org"=${a.org} AND "id"=${r.id} AND "state"='submitted'`;
    if (count !== 1) throw Error("Review already recorded");
    return { score, passed };
  }
  throw Error("Unknown action");
}
