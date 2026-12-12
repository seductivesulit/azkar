import "server-only";
import { prisma } from "@/lib/db";
import { randomUUID } from "node:crypto";
import {
  questionSet,
  validateResponses,
  exerciseResult,
  publicQuestions,
  tracks,
  type SessionKind,
} from "@/lib/domain/azkar-simulations";
import { schemes } from "@/lib/domain/azkar-journey";
type Row = {
  id: string;
  kind: SessionKind;
  scheme: string;
  track: string;
  level: string;
  title: string;
  responses: string;
  status: string;
  revision: number;
  createdAt: string;
  updatedAt: string;
};
async function get(org: string, user: string, id: string) {
  return (
    await prisma.$queryRaw<
      Row[]
    >`SELECT "id","kind","scheme","track","level","title","responses","status","revision","createdAt","updatedAt" FROM "AzkarSimulation" WHERE "organizationId"=${org} AND "userId"=${user} AND "id"=${id}`
  )[0];
}
function details(r: Row) {
  const qs = questionSet(r.kind, r.scheme, r.track, r.level),
    responses = validateResponses(JSON.parse(r.responses), qs);
  return {
    ...r,
    responses,
    questions: publicQuestions(qs),
    result: r.status === "completed" ? exerciseResult(qs, responses) : null,
  };
}
export async function simulations(org: string, user: string) {
  return (
    await prisma.$queryRaw<
      Row[]
    >`SELECT "id","kind","scheme","track","level","title","responses","status","revision","createdAt","updatedAt" FROM "AzkarSimulation" WHERE "organizationId"=${org} AND "userId"=${user} ORDER BY "updatedAt" DESC LIMIT 100`
  ).map((r) => {
    const { questions, responses, result, ...rest } = details(r);
    return {
      ...rest,
      answered: Object.keys(responses).length,
      total: questions.length,
      score: result?.score ?? null,
    };
  });
}
export async function simulation(org: string, user: string, id: string) {
  const r = await get(org, user, id);
  return r ? details(r) : null;
}
export async function createSimulation(org: string, user: string, b: Record<string, unknown>) {
  const { kind, scheme, track, level, title } = b;
  if (
    (kind !== "audit" && kind !== "competency") ||
    typeof scheme !== "string" ||
    !schemes.some((s) => s.id === scheme) ||
    typeof track !== "string" ||
    (kind === "competency" && !tracks.some((t) => t.id === track)) ||
    typeof level !== "string" ||
    !["beginner", "intermediate", "advanced"].includes(level) ||
    typeof title !== "string" ||
    !title.trim() ||
    title.length > 160
  )
    throw Error("Invalid exercise profile");
  const id = randomUUID(),
    now = new Date().toISOString();
  const n =
    await prisma.$executeRaw`INSERT INTO "AzkarSimulation" ("id","organizationId","userId","kind","scheme","track","level","title","responses","status","revision","createdAt","updatedAt") SELECT ${id},${org},${user},${kind},${scheme},${track},${level},${title.trim()},'{}','in-progress',0,${now},${now} WHERE (SELECT COUNT(*) FROM "AzkarSimulation" WHERE "organizationId"=${org} AND "userId"=${user})<200`;
  if (n !== 1) throw Error("Session limit reached");
  return simulation(org, user, id);
}
export async function saveSimulation(
  org: string,
  user: string,
  id: string,
  b: Record<string, unknown>,
) {
  const r = await get(org, user, id);
  if (!r) return null;
  if (r.status === "completed" || b.revision !== r.revision) throw Error("SESSION_CONFLICT");
  const qs = questionSet(r.kind, r.scheme, r.track, r.level),
    responses = validateResponses(b.responses, qs),
    result = exerciseResult(qs, responses);
  if (b.finish === true && !result.complete)
    throw Error("Complete all questions before finalizing");
  const status = b.finish === true ? "completed" : "in-progress",
    now = new Date().toISOString(),
    next = r.revision + 1;
  const n =
    await prisma.$executeRaw`UPDATE "AzkarSimulation" SET "responses"=${JSON.stringify(responses)},"status"=${status},"revision"=${next},"updatedAt"=${now} WHERE "id"=${id} AND "organizationId"=${org} AND "userId"=${user} AND "revision"=${r.revision} AND "status"='in-progress'`;
  if (n !== 1) throw Error("SESSION_CONFLICT");
  return simulation(org, user, id);
}
