import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/db";
import { hashToken } from "./password";

export interface RefreshSessionRecord {
  id: string;
  userId: string;
  issuedAt: Date;
  expiresAt: Date;
  revokedAt: Date | null;
}

const REFRESH_TOKEN_TTL_SECONDS = 60 * 60 * 24 * 400;

export function createRefreshToken(): string {
  return `${randomUUID()}.${randomUUID().replace(/-/g, "")}`;
}

export async function storeRefreshSession(
  userId: string,
  token: string
): Promise<RefreshSessionRecord> {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + REFRESH_TOKEN_TTL_SECONDS * 1000);
  const id = randomUUID();

  await prisma.$executeRawUnsafe(
    `INSERT INTO "TqyidRefreshSession" ("id", "userId", "tokenHash", "issuedAt", "expiresAt")
     VALUES (?, ?, ?, ?, ?)`,
    id,
    userId,
    hashToken(token),
    now.toISOString(),
    expiresAt.toISOString()
  );

  return { id, userId, issuedAt: now, expiresAt, revokedAt: null };
}

export async function findRefreshSession(token: string): Promise<RefreshSessionRecord | null> {
  const rows = await prisma.$queryRawUnsafe<{ id: string; userId: string; issuedAt: string; expiresAt: string; revokedAt: string | null }[]>(
    `SELECT "id", "userId", "issuedAt", "expiresAt", "revokedAt"
     FROM "TqyidRefreshSession"
     WHERE "tokenHash" = ?`,
    hashToken(token)
  );
  const row = rows[0];
  if (!row) return null;
  return {
    id: row.id,
    userId: row.userId,
    issuedAt: new Date(row.issuedAt),
    expiresAt: new Date(row.expiresAt),
    revokedAt: row.revokedAt ? new Date(row.revokedAt) : null,
  };
}

export async function rotateRefreshSession(
  previous: RefreshSessionRecord,
  nextToken: string
): Promise<RefreshSessionRecord> {
  const next = await storeRefreshSession(previous.userId, nextToken);
  await prisma.$executeRawUnsafe(
    `UPDATE "TqyidRefreshSession" SET "revokedAt" = ?, "rotatedTo" = ? WHERE "id" = ?`,
    new Date().toISOString(),
    next.id,
    previous.id
  );
  return next;
}

export async function revokeRefreshSession(token: string): Promise<void> {
  await prisma.$executeRawUnsafe(
    `UPDATE "TqyidRefreshSession" SET "revokedAt" = ? WHERE "tokenHash" = ?`,
    new Date().toISOString(),
    hashToken(token)
  );
}

export async function revokeAllRefreshSessions(userId: string): Promise<void> {
  await prisma.$executeRawUnsafe(
    `UPDATE "TqyidRefreshSession" SET "revokedAt" = ? WHERE "userId" = ? AND "revokedAt" IS NULL`,
    new Date().toISOString(),
    userId
  );
}
