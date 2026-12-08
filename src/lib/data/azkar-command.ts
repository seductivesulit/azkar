import "server-only";
import { prisma } from "@/lib/db";
import { randomUUID } from "node:crypto";
import { listCases } from "./preparation-cases";
import { loadPreparation } from "./preparation";
import { evaluate, activeCatalogue, blankCheck, type Mode } from "@/lib/domain/preparation";
import { selectedScheme } from "@/lib/domain/azkar-journey";
import { courseList } from "./azkar-learning";
import { reviewSummary } from "./azkar-evidence-review";
import { isCadence, nextOccurrence, validDate, type Cadence } from "@/lib/domain/azkar-schedule";
export type Task = {
  id: string;
  title: string;
  dueDate: string;
  priority: "high" | "normal" | "low";
  status: "open" | "done";
  createdAt: string;
  cadence?: Cadence;
  anchorDay?: number;
  nextTaskId?: string | null;
};
export async function listTasks(org: string, user: string): Promise<Task[]> {
  return prisma.$queryRaw<
    Task[]
  >`SELECT t."id",t."title",t."dueDate",t."priority",t."status",t."createdAt",COALESCE(r."cadence",'none') AS "cadence",r."anchorDay",r."nextTaskId" FROM "AzkarTask" t LEFT JOIN "AzkarPersonalRecurrence" r ON r."taskId"=t."id" AND r."organizationId"=t."organizationId" AND r."userId"=t."userId" WHERE t."organizationId"=${org} AND t."userId"=${user} ORDER BY t."status" DESC,t."dueDate",t."createdAt" DESC`;
}
export async function createTask(
  org: string,
  user: string,
  title: string,
  dueDate: string,
  priority: Task["priority"],
  cadence: Cadence = "none",
) {
  if (
    !title.trim() ||
    title.length > 240 ||
    !["high", "normal", "low"].includes(priority) ||
    !validDate(dueDate) ||
    !isCadence(cadence)
  )
    throw Error("Invalid task");
  const id = randomUUID(),
    createdAt = new Date().toISOString();
  return prisma.$transaction(async (tx) => {
    const n =
      await tx.$executeRaw`INSERT INTO "AzkarTask" ("id","organizationId","userId","title","dueDate","priority","status","createdAt") SELECT ${id},${org},${user},${title.trim()},${dueDate},${priority},'open',${createdAt} WHERE (SELECT COUNT(*) FROM "AzkarTask" WHERE "organizationId"=${org} AND "userId"=${user})<1000`;
    if (n !== 1) throw Error("Task limit reached");
    if (cadence !== "none")
      await tx.$executeRaw`INSERT INTO "AzkarPersonalRecurrence" ("taskId","organizationId","userId","cadence","anchorDay","nextTaskId") VALUES (${id},${org},${user},${cadence},${Number(dueDate.slice(-2))},NULL)`;
    return {
      id,
      title: title.trim(),
      dueDate,
      priority,
      status: "open" as const,
      createdAt,
      cadence,
    };
  });
}
export async function changeTask(org: string, user: string, id: string, status: Task["status"]) {
  if (!["open", "done"].includes(status)) throw Error("Invalid status");
  return prisma.$transaction(async (tx) => {
    const row = (
      await tx.$queryRaw<
        Task[]
      >`SELECT t."id",t."title",t."dueDate",t."priority",t."status",t."createdAt",COALESCE(r."cadence",'none') AS "cadence",r."anchorDay",r."nextTaskId" FROM "AzkarTask" t LEFT JOIN "AzkarPersonalRecurrence" r ON r."taskId"=t."id" AND r."organizationId"=t."organizationId" AND r."userId"=t."userId" WHERE t."id"=${id} AND t."organizationId"=${org} AND t."userId"=${user}`
    )[0];
    if (!row) return 0;
    if (row.status === status) return 1;
    const n =
      await tx.$executeRaw`UPDATE "AzkarTask" SET "status"=${status} WHERE "id"=${id} AND "organizationId"=${org} AND "userId"=${user} AND "status"=${row.status}`;
    if (n !== 1) throw Error("Task changed; reload");
    if (status === "done" && row.cadence && row.cadence !== "none" && !row.nextTaskId) {
      const nextId = randomUUID(),
        due = nextOccurrence(
          row.dueDate,
          row.cadence,
          row.anchorDay ?? Number(row.dueDate.slice(-2)),
        ),
        createdAt = new Date().toISOString();
      const inserted =
        await tx.$executeRaw`INSERT INTO "AzkarTask" ("id","organizationId","userId","title","dueDate","priority","status","createdAt") SELECT ${nextId},${org},${user},${row.title},${due},${row.priority},'open',${createdAt} WHERE (SELECT COUNT(*) FROM "AzkarTask" WHERE "organizationId"=${org} AND "userId"=${user})<1000`;
      if (inserted !== 1) throw Error("Task limit reached");
      await tx.$executeRaw`INSERT INTO "AzkarPersonalRecurrence" ("taskId","organizationId","userId","cadence","anchorDay","nextTaskId") VALUES (${nextId},${org},${user},${row.cadence},${row.anchorDay ?? Number(row.dueDate.slice(-2))},NULL)`;
      await tx.$executeRaw`UPDATE "AzkarPersonalRecurrence" SET "nextTaskId"=${nextId} WHERE "taskId"=${id} AND "organizationId"=${org} AND "userId"=${user} AND "nextTaskId" IS NULL`;
    }
    return 1;
  });
}
export async function commandData(org: string, user: string) {
  const cases = [];
  for (const mode of ["application", "practice"] as Mode[]) {
    const named = await listCases(org, user, mode);
    for (const c of [{ id: "default", title: "Main workspace" }, ...named]) {
      const w = await loadPreparation(org, user, c.id === "default" ? mode : mode + ":" + c.id);
      if (!w.revision && c.id === "default") continue;
      const s = evaluate(w),
        independent =
          mode === "application"
            ? await reviewSummary(org, user, c.id === "default" ? mode : mode + ":" + c.id)
            : null;
      cases.push({
        independentReview: independent,
        id: c.id,
        title: c.title,
        mode,
        applicant: w.applicant,
        scheme: selectedScheme(w.scheme)?.name ?? w.scheme,
        revision: w.revision,
        reviewDueDate: w.journey.reviewDueDate,
        score: s.score,
        gaps: s.gaps,
        pending: s.pending,
        reviewComplete: s.reviewComplete,
        actions: activeCatalogue(w)
          .filter((r) => {
            const c = w.checks[r.id] ?? blankCheck;
            return (
              c.status === "gap" ||
              c.status === "pending" ||
              (c.status === "verified" && (!c.source || !c.evidence)) ||
              (c.status === "not-applicable" && (!c.source || !c.action))
            );
          })
          .slice(0, 5)
          .map((r) => ({
            title: r.title,
            action: w.checks[r.id]?.action || "Review evidence and record action",
          })),
      });
    }
  }
  const [tasks, courses] = await Promise.all([
    listTasks(org, user),
    courseList(org, user).catch(() => []),
  ]);
  const application = cases.filter((c) => c.mode === "application");
  return {
    cases,
    tasks,
    courses,
    summary: {
      applications: application.length,
      practice: cases.length - application.length,
      gaps: application.reduce((n, c) => n + c.gaps, 0),
      pending: application.reduce((n, c) => n + c.pending, 0),
      reviewComplete: application.filter((c) => c.independentReview?.complete).length,
      openTasks: tasks.filter((t) => t.status === "open").length,
      courseUnitsRead: courses.reduce((n, c) => n + c.completed, 0),
      courseUnits: courses.reduce((n, c) => n + c.units, 0),
    },
  };
}
