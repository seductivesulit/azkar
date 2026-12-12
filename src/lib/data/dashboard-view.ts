import type { Users } from "@prisma/client";
import { getAlertSummary, getOrganization } from "@/lib/data/organization";
import {
  buildComplianceScore,
  buildDashboardStats,
  buildReadiness,
  buildTimeline,
  buildUpcomingDeadlines,
} from "@/lib/data/dashboard";
import { loadOnboardingContext } from "@/lib/data/onboarding";
import { deriveHeLifecycle } from "@/lib/domain/regime";
import { DASHBOARD_ONBOARDING_CARDS, ONBOARDING_STEP_META } from "@/lib/domain/onboarding";
import type { DashboardViewData } from "@/components/dashboard/dashboard-types";

const HE_TOOLTIP =
  "A Halal Executive must be designated before audits and NCRs can be created under MHMS 2020.";

export async function buildDashboardViewData(
  user: Users,
  organizationId: string,
): Promise<DashboardViewData> {
  const [
    organization,
    stats,
    readiness,
    complianceScore,
    deadlines,
    alertSummary,
    timeline,
    onboarding,
  ] = await Promise.all([
    getOrganization(organizationId),
    buildDashboardStats(organizationId),
    buildReadiness(organizationId),
    buildComplianceScore(organizationId),
    buildUpcomingDeadlines(organizationId),
    getAlertSummary(organizationId),
    buildTimeline(organizationId, "30D"),
    loadOnboardingContext(user.id, organizationId),
  ]);

  const lifecycle = deriveHeLifecycle({
    mhmsMode: organization?.mhmsMode ?? null,
    jakimScheme: organization?.jakimScheme ?? null,
    industryCategory: organization?.industryCategory ?? null,
    brandEstablishmentCount: organization?.brandEstablishmentCount ?? null,
    role: user.role,
    isHalalExecutive: user.isHalalExecutive === true,
    organizationHasHalalExecutive: Boolean(organization?.halalExecutiveId),
    hasHeHistory: organization?.hasHeHistory === true,
  });

  const cards = DASHBOARD_ONBOARDING_CARDS.map((step) => {
    const meta = ONBOARDING_STEP_META[step];
    return {
      key: step,
      title: meta.title,
      description: meta.description,
      href: meta.href,
      minutes: meta.minutes,
      required: meta.required,
      locked: meta.locked,
    };
  });

  const auditBanner = {
    show: stats.audits.completed === 0,
    href: "/audits/new",
  };

  return {
    onboarding: {
      cards,
      completed: DASHBOARD_ONBOARDING_CARDS.filter((step) => onboarding.state[step]).length,
      total: DASHBOARD_ONBOARDING_CARDS.length,
    },
    auditBanner,
    readiness: {
      status: complianceScore.status,
      score: complianceScore.score,
      level: complianceScore.grade,
      breakdown: Object.fromEntries(
        Object.entries(readiness.scoreBreakdown).map(([key, value]) => [key, value]),
      ),
      recommendations: readiness.recommendations.map((recommendation) => ({
        id: recommendation.id,
        description: recommendation.description,
        impact: recommendation.impact,
        action: recommendation.action,
        href: recommendation.href,
        urgency: recommendation.urgency,
        pilier: recommendation.pilier,
      })),
    },
    deadlines: {
      items: deadlines.deadlines,
      total: deadlines.total,
      horizonDays: deadlines.horizonDays,
    },
    alerts: alertSummary.alerts,
    stats: {
      certificates: {
        total: stats.certificates.total,
        active: stats.certificates.active,
        expiringSoon: stats.certificates.expiringSoon,
      },
      documents: { total: stats.documents.total },
      audits: { total: stats.audits.total, completed: stats.audits.completed },
      ncrs: { total: stats.ncrs.total, open: stats.ncrs.open },
      suppliers: { total: stats.suppliers.total, qualified: stats.suppliers.qualified },
      documentCoverage: stats.documentCoverage,
      certificateHealth: stats.certificateHealth,
      ncrTrend90d: stats.ncrTrend90d,
    },
    indicators: { timeline: timeline.data },
    gates: {
      canCreateAudit: lifecycle.canActAsAuthority,
      canCreateNcr: lifecycle.canActAsAuthority,
      heRequired: lifecycle.reserveToHE,
      heTooltip: HE_TOOLTIP,
    },
  };
}
