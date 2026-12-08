import "server-only";
import { prisma } from "@/lib/db";
import { randomUUID } from "node:crypto";
import type { askAzkar, Persona } from "./azkar-ai";
type Result = Awaited<ReturnType<typeof askAzkar>>;
type Turn = { id: string; persona: Persona; question: string; result: Result; createdAt: string };
type Thread = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
  revision: number;
};
async function prune() {
  const now = new Date().toISOString();
  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`DELETE FROM "AzkarConversationTurn" WHERE "threadId" IN (SELECT "id" FROM "AzkarConversation" WHERE "expiresAt"<=${now})`;
    await tx.$executeRaw`DELETE FROM "AzkarConversation" WHERE "expiresAt"<=${now}`;
  });
}
export async function conversations(org: string, user: string) {
  await prune();
  return prisma.$queryRaw<
    Thread[]
  >`SELECT "id","title","createdAt","updatedAt","expiresAt","revision" FROM "AzkarConversation" WHERE "org"=${org} AND "userId"=${user} ORDER BY "updatedAt" DESC LIMIT 100`;
}
export async function conversation(org: string, user: string, id: string) {
  const t = (
    await prisma.$queryRaw<
      Thread[]
    >`SELECT "id","title","createdAt","updatedAt","expiresAt","revision" FROM "AzkarConversation" WHERE "org"=${org} AND "userId"=${user} AND "id"=${id} AND "expiresAt">${new Date().toISOString()}`
  )[0];
  if (!t) return null;
  const rows = await prisma.$queryRaw<
    (Omit<Turn, "result"> & { result: string })[]
  >`SELECT "id","persona","question","result","createdAt" FROM "AzkarConversationTurn" WHERE "org"=${org} AND "userId"=${user} AND "threadId"=${id} ORDER BY "sequence" ASC`;
  return { ...t, turns: rows.map((r) => ({ ...r, result: JSON.parse(r.result) as Result })) };
}
export async function recordTurn(
  org: string,
  user: string,
  threadId: string | null,
  revision: number,
  persona: Persona,
  question: string,
  result: Result,
) {
  await prune();
  const id = threadId ?? randomUUID(),
    now = new Date().toISOString(),
    expiresAt = new Date(Date.now() + 30 * 86400000).toISOString(),
    turnId = randomUUID(),
    payload = JSON.stringify(result);
  if (payload.length > 150000) throw Error("Conversation response exceeds storage limit");
  await prisma.$transaction(async (tx) => {
    if (threadId) {
      const n =
        await tx.$executeRaw`UPDATE "AzkarConversation" SET "revision"="revision"+1,"updatedAt"=${now},"expiresAt"=${expiresAt} WHERE "org"=${org} AND "userId"=${user} AND "id"=${id} AND "revision"=${revision} AND "revision"<50 AND "expiresAt">${now}`;
      if (n !== 1) throw Error("CONVERSATION_CONFLICT");
    } else {
      const n =
        await tx.$executeRaw`INSERT INTO "AzkarConversation" ("id","org","userId","title","createdAt","updatedAt","expiresAt","revision") SELECT ${id},${org},${user},${question.slice(0, 100)},${now},${now},${expiresAt},1 WHERE (SELECT COUNT(*) FROM "AzkarConversation" WHERE "org"=${org} AND "userId"=${user})<100`;
      if (n !== 1) throw Error("CONVERSATION_LIMIT");
    }
    await tx.$executeRaw`INSERT INTO "AzkarConversationTurn" ("id","threadId","org","userId","persona","question","result","createdAt","sequence") VALUES (${turnId},${id},${org},${user},${persona},${question},${payload},${now},${revision + 1})`;
  });
  return { id, revision: revision + 1, turnId, expiresAt };
}
export async function deleteConversation(org: string, user: string, id: string) {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`DELETE FROM "AzkarConversationTurn" WHERE "org"=${org} AND "userId"=${user} AND "threadId"=${id}`;
    return tx.$executeRaw`DELETE FROM "AzkarConversation" WHERE "org"=${org} AND "userId"=${user} AND "id"=${id}`;
  });
}
