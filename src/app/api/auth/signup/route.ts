import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { isSameOrigin } from "@/lib/api/preparation-origin";
import { permitAuthAttempt } from "@/lib/auth/throttle";
import { issueSessionForUser } from "@/lib/auth/issuer";
import { setSessionCookie } from "@/lib/auth/session";
import { hashPassword } from "@/lib/auth/password";
import {
  validateDeclaration,
  type InstitutionalDeclaration,
} from "@/lib/domain/institutional-governance";
import { recordInstitutionalProfile } from "@/lib/data/institutional-governance";
import { isCountryName } from "@/lib/domain/countries";

interface SignupBody {
  organizationName?: unknown;
  name?: unknown;
  email?: unknown;
  password?: unknown;
  country?: unknown;
  industrySize?: unknown;
  operatingCountry?: unknown;
  targetMarket?: unknown;
  pathway?: unknown;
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
  if (!isSameOrigin(request))
    return NextResponse.json({ error: "FORBIDDEN_ORIGIN" }, { status: 403 });
  if (Number(request.headers.get("content-length") || 0) > 16384)
    return NextResponse.json({ error: "PAYLOAD_TOO_LARGE" }, { status: 413 });
  let body: SignupBody;
  try {
    body = (await request.json()) as SignupBody;
  } catch {
    return NextResponse.json({ error: "INVALID_PAYLOAD" }, { status: 400 });
  }

  const organizationName =
    typeof body.organizationName === "string" ? body.organizationName.trim() : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const country = typeof body.country === "string" ? body.country.trim() : "Malaysia";
  const industrySize =
    body.industrySize === "SMALL_INDUSTRY_IHCS" ? "SMALL_INDUSTRY_IHCS" : "LARGE_INDUSTRY_HAS";

  if (
    !organizationName ||
    organizationName.length > 200 ||
    !name ||
    name.length > 150 ||
    !isCountryName(country) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 254 ||
    password.length < 8 ||
    password.length > 1024
  ) {
    return NextResponse.json({ error: "INVALID_PAYLOAD" }, { status: 400 });
  }

  let declaration: InstitutionalDeclaration;
  try {
    declaration = validateDeclaration(country, body);
  } catch {
    return NextResponse.json({ error: "INVALID_JURISDICTION" }, { status: 400 });
  }
  if (
    !(await permitAuthAttempt("signup-total", "all", 30)) ||
    !(await permitAuthAttempt("signup", email, 5))
  )
    return NextResponse.json({ error: "TRY_LATER" }, { status: 429 });
  const existing = await prisma.users.findFirst({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "EMAIL_TAKEN" }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.$transaction(async (tx) => {
    const organization = await tx.organizations.create({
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

    const newUser = await tx.users.create({
      data: {
        email,
        name,
        organizationId: organization.id,
        role: "ADMIN",
        isActive: true,
        preferences: JSON.stringify({ language: "en", theme: "light" }),
      },
    });

    await tx.subscription.create({
      data: {
        organizationId: organization.id,
        plan: "STARTER",
        status: "TRIALING",
        billingMethod: "CARD",
        billingInterval: "MONTHLY",
        trialEndsAt: new Date(Date.now() + TRIAL_DAYS * 24 * 60 * 60 * 1000),
      },
    });

    await tx.user_onboardings.create({
      data: { userId: newUser.id, organizationId: organization.id },
    });

    await tx.$executeRaw`INSERT INTO "AzkarCredential" ("userId","passwordHash","updatedAt") VALUES (${newUser.id},${passwordHash},${new Date().toISOString()})`;
    await recordInstitutionalProfile(tx, organization.id, declaration);
    return newUser;
  });

  const envelope = await issueSessionForUser(user);
  await setSessionCookie(envelope);

  return NextResponse.json({ success: true, redirectTo: "/dashboard" });
}
