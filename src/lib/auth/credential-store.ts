import { prisma } from "@/lib/db";
import { hashPassword } from "./password";

export async function setCredential(userId: string, password: string): Promise<void> {
  const passwordHash = await hashPassword(password);
  await prisma.$executeRawUnsafe(
    `INSERT INTO "TqyidCredential" ("userId", "passwordHash", "updatedAt")
     VALUES (?, ?, ?)
     ON CONFLICT("userId") DO UPDATE SET "passwordHash" = excluded."passwordHash", "updatedAt" = excluded."updatedAt"`,
    userId,
    passwordHash,
    new Date().toISOString()
  );
}

export async function getCredential(userId: string): Promise<string | null> {
  const rows = await prisma.$queryRawUnsafe<{ passwordHash: string }[]>(
    `SELECT "passwordHash" FROM "TqyidCredential" WHERE "userId" = ?`,
    userId
  );
  return rows[0]?.passwordHash ?? null;
}
