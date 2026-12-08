import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { isSameOrigin } from "@/lib/api/preparation-origin";
import { permitAuthAttempt } from "@/lib/auth/throttle";
import { hashToken, hashPassword } from "@/lib/auth/password";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request))
    return NextResponse.json({ error: "FORBIDDEN_ORIGIN" }, { status: 403 });
  if (Number(request.headers.get("content-length") || 0) > 16384)
    return NextResponse.json({ error: "PAYLOAD_TOO_LARGE" }, { status: 413 });
  let token = "";
  let password = "";

  try {
    const body = (await request.json()) as { token?: unknown; password?: unknown };
    token = typeof body.token === "string" ? body.token : "";
    password = typeof body.password === "string" ? body.password : "";
  } catch {
    return NextResponse.json({ error: "INVALID_PAYLOAD" }, { status: 400 });
  }

  if (!/^[a-f0-9]{48}$/i.test(token) || password.length < 8 || password.length > 1024) {
    return NextResponse.json({ error: "INVALID_PAYLOAD" }, { status: 400 });
  }

  if (
    !(await permitAuthAttempt("reset-total", "all", 100)) ||
    !(await permitAuthAttempt("reset", token, 5))
  )
    return NextResponse.json({ error: "TRY_LATER" }, { status: 429 });
  const passwordHash = await hashPassword(password),
    now = new Date();
  const done = await prisma.$transaction(async (tx) => {
    const record = await tx.authEmailRequest.findFirst({
      where: {
        kind: "PASSWORD_RECOVERY",
        tokenHash: hashToken(token),
        consumedAt: null,
        expiresAt: { gt: now },
      },
    });
    if (!record?.userId) return false;
    const user = await tx.users.findFirst({
      where: { id: record.userId, isActive: true, deletedAt: null },
    });
    if (!user) return false;
    const n = await tx.authEmailRequest.updateMany({
      where: { id: record.id, consumedAt: null, expiresAt: { gt: now } },
      data: { consumedAt: now },
    });
    if (n.count !== 1) return false;
    await tx.$executeRaw`INSERT INTO "AzkarCredential" ("userId","passwordHash","updatedAt") VALUES (${user.id},${passwordHash},${now.toISOString()}) ON CONFLICT("userId") DO UPDATE SET "passwordHash"=excluded."passwordHash","updatedAt"=excluded."updatedAt"`;
    await tx.$executeRaw`UPDATE "AzkarRefreshSession" SET "revokedAt"=${now.toISOString()} WHERE "userId"=${user.id} AND "revokedAt" IS NULL`;
    await tx.authEmailRequest.updateMany({
      where: { userId: user.id, kind: "PASSWORD_RECOVERY", consumedAt: null },
      data: { consumedAt: now },
    });
    return true;
  });
  return NextResponse.json(done ? { success: true } : { error: "INVALID_TOKEN" }, {
    status: done ? 200 : 400,
  });
}
