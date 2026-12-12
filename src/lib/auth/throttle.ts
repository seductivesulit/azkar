import { prisma } from "@/lib/db";
import { hashToken } from "./password";
export async function permitAuthAttempt(
  scope: string,
  identity: string,
  limit: number,
  windowMs = 900000,
) {
  const now = Date.now(),
    bucket = Math.floor(now / windowMs) * windowMs,
    key = hashToken(scope + ":" + identity);
  const n =
    await prisma.$executeRaw`INSERT INTO "AzkarAuthLimit" ("key","bucket","count") VALUES (${key},${bucket},1) ON CONFLICT("key") DO UPDATE SET "count"=CASE WHEN "AzkarAuthLimit"."bucket"=excluded."bucket" THEN "AzkarAuthLimit"."count"+1 ELSE 1 END,"bucket"=excluded."bucket" WHERE "AzkarAuthLimit"."bucket"<>excluded."bucket" OR "AzkarAuthLimit"."count"<${limit}`;
  return n === 1;
}
