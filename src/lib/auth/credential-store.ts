import { prisma } from "@/lib/db";
import { hashPassword } from "./password";
export async function setCredential(userId: string, password: string): Promise<void> {
  const passwordHash = await hashPassword(password),
    now = new Date().toISOString();
  await prisma.$executeRaw`INSERT INTO "AzkarCredential" ("userId","passwordHash","updatedAt") VALUES (${userId},${passwordHash},${now}) ON CONFLICT("userId") DO UPDATE SET "passwordHash"=excluded."passwordHash","updatedAt"=excluded."updatedAt"`;
}
export async function getCredential(userId: string): Promise<string | null> {
  const rows = await prisma.$queryRaw<
    { passwordHash: string }[]
  >`SELECT "passwordHash" FROM "AzkarCredential" WHERE "userId"=${userId}`;
  return rows[0]?.passwordHash ?? null;
}
