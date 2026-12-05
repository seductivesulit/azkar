import { NextResponse, type NextRequest } from "next/server";
import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/db";
import { hashToken } from "@/lib/auth/password";

const RESET_TTL_MINUTES = 60;

export async function POST(request: NextRequest) {
  let email = "";
  try {
    const body = (await request.json()) as { email?: unknown };
    email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  } catch {
    return NextResponse.json({ error: "INVALID_PAYLOAD" }, { status: 400 });
  }

  if (!email) {
    return NextResponse.json({ error: "INVALID_PAYLOAD" }, { status: 400 });
  }

  const user = await prisma.users.findFirst({ where: { email, isActive: true } });

  // The response never reveals whether the address exists.
  if (user) {
    const token = randomBytes(24).toString("hex");
    await prisma.authEmailRequest.create({
      data: {
        kind: "PASSWORD_RECOVERY",
        email,
        userId: user.id,
        tokenHash: hashToken(token),
        language: "en",
        expiresAt: new Date(Date.now() + RESET_TTL_MINUTES * 60 * 1000),
      },
    });
  }

  return NextResponse.json({ success: true });
}
