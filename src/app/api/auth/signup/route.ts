import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { issueSessionForUser } from "@/lib/auth/issuer";
import { setSessionCookie } from "@/lib/auth/session";
import { setCredential } from "@/lib/auth/credential-store";

interface SignupBody {
  organizationName?: unknown;
  name?: unknown;
  email?: unknown;
  password?: unknown;
  country?: unknown;
  industrySize?: unknown;
}

const TRIAL_DAYS = 14;

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 48);
}

export async function POST(request: NextRequest) {
  let body: SignupBody;
  try {
    body = (await request.json()) as SignupBody;
  } catch {
    return NextResponse.json({ error: "INVALID_PAYLOAD" }, { status: 400 });
  }

  const organizationName = typeof body.organizationName === "string" ? body.organizationName.trim() : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const country = typeof body.country === "string" ? body.country.trim() : "Malaysia";
  const industrySize =
    body.industrySize === "SMALL_INDUSTRY_IHCS" ? "SMALL_INDUSTRY_IHCS" : "LARGE_INDUSTRY_HAS";

  if (!organizationName || !name || !email || password.length < 8) {
    return NextResponse.json({ error: "INVALID_PAYLOAD" }, { status: 400 });
  }

  const existing = await prisma.users.findFirst({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "EMAIL_TAKEN" }, { status: 409 });
  }

  const organization = await prisma.organizations.create({
    data: {
      name: organizationName,
      slug: slugify(organizationName),
      country,
      industry_size: industrySize,
      compliance_mode: "STANDARD",
      mhmsMode: industrySize === "SMALL_INDUSTRY_IHCS" ? "IHCS" : "HAS",
      pricingPlan: "STARTER",
      maxUsers: 5,
      maxSites: 1,
      isDemo: false,
    },
  });

  const user = await prisma.users.create({
    data: {
      email,
      name,
      organizationId: organization.id,
      role: "ADMIN",
      isActive: true,
      preferences: JSON.stringify({ language: "en", theme: "light" }),
    },
  });

  await prisma.subscription.create({
    data: {
      organizationId: organization.id,
      plan: "STARTER",
      status: "TRIALING",
      billingMethod: "CARD",
      billingInterval: "MONTHLY",
      trialEndsAt: new Date(Date.now() + TRIAL_DAYS * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.user_onboardings.create({
    data: { userId: user.id, organizationId: organization.id },
  });

  await setCredential(user.id, password);

  const envelope = await issueSessionForUser(user);
  await setSessionCookie(envelope);

  return NextResponse.json({ success: true, redirectTo: "/dashboard" });
}
