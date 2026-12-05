import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { issueSessionForUser } from "@/lib/auth/issuer";
import { setSessionCookie } from "@/lib/auth/session";
import { verifyPassword } from "@/lib/auth/password";
import { getCredential } from "@/lib/auth/credential-store";

interface LoginBody {
  email?: unknown;
  password?: unknown;
}

export async function POST(request: NextRequest) {
  let body: LoginBody;
  try {
    body = (await request.json()) as LoginBody;
  } catch {
    return NextResponse.json({ error: "INVALID_PAYLOAD" }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || email.length>254 || !password || password.length>1024) {
    return NextResponse.json({ error: "INVALID_PAYLOAD" }, { status: 400 });
  }

  const user = await prisma.users.findFirst({ where: { email } });
  if (!user || user.isActive === false || user.deletedAt !== null) {
    return NextResponse.json({ error: "INVALID_CREDENTIALS" }, { status: 401 });
  }

  const storedHash = await getCredential(user.id);
  if (!storedHash) {
    return NextResponse.json({ error: "INVALID_CREDENTIALS" }, { status: 401 });
  }

  const valid = await verifyPassword(password, storedHash);
  if (!valid) {
    return NextResponse.json({ error: "INVALID_CREDENTIALS" }, { status: 401 });
  }

  const envelope = await issueSessionForUser(user);
  await setSessionCookie(envelope);

  return NextResponse.json({
    success: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId,
      organization: user.organizationId
        ? await prisma.organizations.findUnique({
            where: { id: user.organizationId },
            select: { id: true, name: true, slug: true, country: true },
          })
        : null,
    },
  });
}
