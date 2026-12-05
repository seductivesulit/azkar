import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { hashToken } from "@/lib/auth/password";
import { setCredential } from "@/lib/auth/credential-store";

export async function POST(request: NextRequest) {
  let token = "";
  let password = "";

  try {
    const body = (await request.json()) as { token?: unknown; password?: unknown };
    token = typeof body.token === "string" ? body.token : "";
    password = typeof body.password === "string" ? body.password : "";
  } catch {
    return NextResponse.json({ error: "INVALID_PAYLOAD" }, { status: 400 });
  }

  if (!token || password.length < 8) {
    return NextResponse.json({ error: "INVALID_PAYLOAD" }, { status: 400 });
  }

  const request_ = await prisma.authEmailRequest.findFirst({
    where: { kind: "PASSWORD_RECOVERY", tokenHash: hashToken(token), consumedAt: null },
  });

  if (!request_ || !request_.userId) {
    return NextResponse.json({ error: "INVALID_TOKEN" }, { status: 400 });
  }
  if (request_.expiresAt && request_.expiresAt.getTime() < Date.now()) {
    return NextResponse.json({ error: "TOKEN_EXPIRED" }, { status: 400 });
  }

  await setCredential(request_.userId, password);
  await prisma.authEmailRequest.update({
    where: { id: request_.id },
    data: { consumedAt: new Date() },
  });

  return NextResponse.json({ success: true });
}
