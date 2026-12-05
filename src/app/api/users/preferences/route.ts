import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { prisma } from "@/lib/db";

interface StoredPreferences {
  language?: string;
  timezone?: string;
  dateFormat?: string;
  emailNotifications?: boolean;
  alertsNotifications?: boolean;
  weeklyReport?: boolean;
  theme?: string;
  disabledAlerts?: string[];
  jakimStrictMode?: boolean;
  organizationSize?: string;
  analyticsConsent?: string;
  analyticsConsentAt?: string;
}

const DEFAULTS: StoredPreferences = {
  language: "en",
  timezone: "Asia/Kuala_Lumpur",
  dateFormat: "DD/MM/YYYY",
  emailNotifications: true,
  alertsNotifications: true,
  weeklyReport: false,
  theme: "light",
  disabledAlerts: [],
  jakimStrictMode: false,
  analyticsConsent: "granted",
};

/** The `Users.preferences` column stores the preferences document as JSON text. */
function parseStoredPreferences(value: unknown): StoredPreferences {
  if (typeof value === "object" && value !== null) return value as StoredPreferences;
  if (typeof value !== "string" || value.length === 0) return {};
  try {
    const parsed = JSON.parse(value) as unknown;
    return typeof parsed === "object" && parsed !== null ? (parsed as StoredPreferences) : {};
  } catch {
    return {};
  }
}

export async function GET() {
  const result = await resolveApiSession();
  if (!result.ok) return result.response;

  const { user } = result.session.context;
  const stored = parseStoredPreferences(user.preferences);
  const organization = await prisma.organizations.findUnique({
    where: { id: result.session.organizationId },
    select: { industry_size: true, compliance_mode: true },
  });

  return NextResponse.json({
    preferences: {
      language: stored.language ?? DEFAULTS.language,
      timezone: stored.timezone ?? DEFAULTS.timezone,
      dateFormat: stored.dateFormat ?? DEFAULTS.dateFormat,
      emailNotifications: stored.emailNotifications ?? DEFAULTS.emailNotifications,
      alertsNotifications: stored.alertsNotifications ?? DEFAULTS.alertsNotifications,
      weeklyReport: stored.weeklyReport ?? DEFAULTS.weeklyReport,
      theme: stored.theme ?? DEFAULTS.theme,
      disabledAlerts: stored.disabledAlerts ?? DEFAULTS.disabledAlerts,
      jakimStrictMode:
        stored.jakimStrictMode ?? organization?.compliance_mode === "STRICT",
      organizationSize: stored.organizationSize ?? organization?.industry_size ?? null,
      analyticsConsent: stored.analyticsConsent ?? DEFAULTS.analyticsConsent,
      analyticsConsentAt: stored.analyticsConsentAt ?? user.createdAt?.toISOString() ?? null,
    },
  });
}

export async function PATCH(request: Request) {
  const result = await resolveApiSession();
  if (!result.ok) return result.response;

  const payload = (await request.json().catch(() => ({}))) as Partial<StoredPreferences>;
  const { user } = result.session.context;
  const stored = { ...DEFAULTS, ...parseStoredPreferences(user.preferences) };

  await prisma.users.update({
    where: { id: user.id },
    data: { preferences: JSON.stringify({ ...stored, ...payload }) },
  });

  return NextResponse.json({ preferences: { ...stored, ...payload } });
}
