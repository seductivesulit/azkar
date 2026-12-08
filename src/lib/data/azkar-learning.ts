import "server-only";
import { prisma } from "@/lib/db";
import { sources, course } from "./azkar-knowledge";
import { createHash } from "node:crypto";
import { trainingReferenceUnits } from "@/lib/domain/azkar-training-units";
export type Unit = { id: string; title: string; content: string };
export async function loadCourse(id: string) {
  const c = await course(id);
  if (!c) return null;
  if (id.startsWith("local-training-") && c.source.trainingMode !== "workshop")
    return {
      source: c.source,
      units: trainingReferenceUnits(c.content, c.source.trainingSections),
    };
  const lines = c.content.split(/\r?\n/),
    units: Unit[] = [];
  let title = "Introduction",
    buffer: string[] = [];
  function flush() {
    const content = buffer.join("\n").trim();
    if (content) {
      const id = createHash("sha256")
        .update(title + "\n" + content)
        .digest("hex")
        .slice(0, 20);
      units.push({ id, title, content });
    }
    buffer = [];
  }
  for (const line of lines) {
    if (
      /^#\s+(?:UNIT|MODULE|PART|CHAPTER|BAB|MODUL)\b/i.test(line) ||
      (id.startsWith("local-study-") && /^##\s+/.test(line))
    ) {
      flush();
      title = line.replace(/^#+\s+/, "");
    } else buffer.push(line);
  }
  flush();
  return { source: c.source, units };
}
export async function learningProgress(org: string, user: string) {
  return prisma.$queryRaw<
    { courseId: string; unitId: string; completedAt: string }[]
  >`SELECT "courseId","unitId","completedAt" FROM "AzkarLearningProgress" WHERE "organizationId"=${org} AND "userId"=${user}`;
}
export async function courseList(org: string, user: string) {
  const [list, progress] = await Promise.all([sources(), learningProgress(org, user)]);
  return Promise.all(
    list
      .filter((s) => ["training", "training-reference"].includes(s.kind))
      .map(async (s) => {
        const c = await loadCourse(s.id);
        const units = c?.units ?? [];
        return {
          id: s.id,
          title: s.title,
          reviewStatus: s.reviewStatus,
          category:
            s.trainingCategory ??
            (s.kind === "training" ? "Core assessed pathways" : "Supplementary learning"),
          mode: s.trainingMode ?? (s.kind === "training" ? "core-learning" : "study-reference"),
          note: s.note,
          sourcePages: s.sourcePages,
          units: units.length,
          completed: units.filter((u) =>
            progress.some((p) => p.courseId === s.id && p.unitId === u.id),
          ).length,
        };
      }),
  );
}
export async function setUnitProgress(
  org: string,
  user: string,
  courseId: string,
  unitId: string,
  complete: boolean,
) {
  const c = await loadCourse(courseId);
  if (!c?.units.some((u) => u.id === unitId)) throw Error("Unknown course unit");
  if (complete)
    await prisma.$executeRaw`INSERT INTO "AzkarLearningProgress" ("organizationId","userId","courseId","unitId","completedAt") VALUES (${org},${user},${courseId},${unitId},${new Date().toISOString()}) ON CONFLICT("organizationId","userId","courseId","unitId") DO NOTHING`;
  else
    await prisma.$executeRaw`DELETE FROM "AzkarLearningProgress" WHERE "organizationId"=${org} AND "userId"=${user} AND "courseId"=${courseId} AND "unitId"=${unitId}`;
}
