import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { prisma } from "@/lib/db";
import { getSubscription } from "@/lib/data/organization";
import { loadInstitutionalProfile } from "@/lib/data/institutional-governance";

/** The production payload carries `custom_permissions` as a JSON object. */
function parseCustomPermissions(raw: string | null): Record<string, unknown> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

export async function GET() {
  const result = await resolveApiSession();
  if (!result.ok) return result.response;

  const organizationId = result.session.organizationId;
  if (!organizationId) {
    return NextResponse.json({ error: "Organization not found" }, { status: 404 });
  }

  const [organization, subscription, certificateCount] = await Promise.all([
    prisma.organizations.findUnique({ where: { id: organizationId } }),
    getSubscription(organizationId),
    prisma.certificates.count({ where: { organizationId, status: "ACTIVE", archivedAt: null } }),
  ]);

  if (!organization) {
    return NextResponse.json({ error: "Organization not found" }, { status: 404 });
  }

  const designatedHe = organization.halalExecutiveId
    ? await prisma.users.findUnique({
        where: { id: organization.halalExecutiveId },
        select: { id: true, name: true, email: true, isHalalExecutive: true },
      })
    : null;

  const hasHeHistory = await prisma.audit_logs.findFirst({
    where: { organizationId, action: { in: ["HE_DESIGNATED", "HE_REMOVED"] } },
    select: { id: true },
  });

  return NextResponse.json({
    id: organization.id,
    name: organization.name,
    slug: organization.slug,
    address: organization.address,
    email: organization.email,
    phone: organization.phone,
    logoUrl: organization.logoUrl,
    country: organization.country,
    institutionalGovernance: await loadInstitutionalProfile(organizationId, organization.country),
    createdAt: organization.createdAt?.toISOString() ?? null,
    updatedAt: organization.updatedAt?.toISOString() ?? null,
    industry: organization.industry,
    siteCount: organization.siteCount,
    industry_size: organization.industry_size,
    /* CamelCase alias consumed by the permission context in the client bundle. */
    industrySize: organization.industry_size ?? null,
    industryCategory: organization.industryCategory,
    compliance_mode: organization.compliance_mode,
    /*
     * The production API exposed a camelCase `complianceMode` alias that was
     * absent from the Prisma model and disagreed with `compliance_mode` for
     * the captured organisation. The reconstruction derives the alias from the
     * authoritative column so the two can never diverge.
     */
    complianceMode: organization.compliance_mode,
    custom_permissions: parseCustomPermissions(organization.custom_permissions),
    mhmsMode: organization.mhmsMode,
    hasRating: organization.hasRating,
    lastHasReviewDate: organization.lastHasReviewDate?.toISOString() ?? null,
    ihcMeetingFrequency: organization.ihcMeetingFrequency,
    jakimScheme: organization.jakimScheme,
    brandEstablishmentCount: organization.brandEstablishmentCount,
    kitchenCount: organization.kitchenCount,
    annualRevenue: organization.annualRevenue,
    slaughterPoultryCount: organization.slaughterPoultryCount,
    slaughterSmallRuminantCount: organization.slaughterSmallRuminantCount,
    slaughterLargeRuminantCount: organization.slaughterLargeRuminantCount,
    parentOrganizationId: organization.parentOrganizationId,
    isHeadquarters: organization.isHeadquarters,
    /* Part of the production payload; the recovered schema has no column for it. */
    planInheritedFrom: null,
    supplierPortalEnabled: organization.supplierPortalEnabled,
    supplierPortalSettings: organization.supplierPortalSettings,
    active_certificate_count: certificateCount,
    pricingPlan: organization.pricingPlan,
    planStartedAt: organization.planStartedAt?.toISOString() ?? null,
    planExpiresAt: organization.planExpiresAt?.toISOString() ?? null,
    planConfirmedAt: organization.planConfirmedAt?.toISOString() ?? null,
    billingEmail: organization.billingEmail,
    billingCycle: organization.billingCycle,
    lockedRate: organization.lockedRate,
    lockedDiscountPct: organization.lockedDiscountPct,
    lastComplianceScore: organization.lastComplianceScore,
    registrationNumber: organization.registrationNumber,
    llmOnboardingUntil: organization.llmOnboardingUntil?.toISOString() ?? null,
    llmBonusCredit: organization.llmBonusCredit,
    isEarlyAccess: organization.isEarlyAccess,
    isDemo: organization.isDemo,
    maxUsers: organization.maxUsers,
    maxSites: organization.maxSites,
    halalExecutiveId: organization.halalExecutiveId,
    halalExecutive: designatedHe
      ? {
          id: designatedHe.id,
          name: designatedHe.name,
          email: designatedHe.email,
          isHalalExecutive: designatedHe.isHalalExecutive,
        }
      : null,
    hasHeHistory: Boolean(hasHeHistory),
    subscription: subscription
      ? {
          plan: subscription.plan,
          status: subscription.status,
          billingMethod: subscription.billingMethod,
          trialEndsAt: subscription.trialEndsAt?.toISOString() ?? null,
          currentPeriodEnd: subscription.currentPeriodEnd ?? null,
          cancelAtPeriodEnd: subscription.cancelAtPeriodEnd ?? null,
        }
      : null,
  });
}
