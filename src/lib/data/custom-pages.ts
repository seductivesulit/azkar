import { prisma } from "@/lib/db";
import { getAlertSummary } from "@/lib/data/organization";
import { buildUpcomingDeadlines } from "@/lib/data/dashboard";
import { getOrganization } from "@/lib/data/organization";
import { deriveEffectiveRegime, requirementKeysForRegime } from "@/lib/domain/regime";
import mhmsRequirements from "@/data/mhms-requirements.json";
import type {
  HasOverviewData,
  SettingsData,
  SuperAdminData,
  TraceabilityData,
} from "@/components/custom/custom-pages";

interface MhmsRequirement {
  key: string;
  document: string;
  clause: string;
  title: string;
  kind: string;
}

const MHMS_REQUIREMENTS = mhmsRequirements as MhmsRequirement[];

export async function loadHasOverview(organizationId: string): Promise<HasOverviewData> {
  const [organization, manual, policy, meetings, trainings, reviews, sertu] = await Promise.all([
    getOrganization(organizationId),
    prisma.hasManual.findFirst({ where: { organizationId, archivedAt: null } }),
    prisma.halalPolicy.findFirst({ where: { organizationId, archivedAt: null } }),
    prisma.committeeMeeting.count({ where: { organizationId } }),
    prisma.halalTraining.count({ where: { organizationId } }),
    prisma.hasReview.count({ where: { organizationId } }),
    prisma.sertuRecord.count({ where: { organizationId } }),
  ]);

  const regime = deriveEffectiveRegime({
    mhmsMode: organization?.mhmsMode ?? null,
    jakimScheme: organization?.jakimScheme ?? null,
    industryCategory: organization?.industryCategory ?? null,
    brandEstablishmentCount: organization?.brandEstablishmentCount ?? null,
  });

  const applicableKeys = new Set(
    requirementKeysForRegime(
      regime,
      organization?.jakimScheme ?? null,
      organization?.industryCategory ?? null,
    ),
  );

  const requirements = MHMS_REQUIREMENTS.filter((requirement) =>
    applicableKeys.has(requirement.key),
  ).map((requirement) => ({
    key: requirement.key,
    label: `${requirement.title} — ${requirement.clause}`,
    mandatory: requirement.kind === "REGULATORY",
  }));

  return {
    regime,
    manual: manual ? { status: manual.status, version: manual.version } : null,
    policy: policy ? { status: policy.status, version: policy.version } : null,
    meetings,
    trainings,
    reviews,
    sertu,
    requirements,
  };
}

export async function loadTraceability(organizationId: string): Promise<TraceabilityData> {
  const [batches, rawMaterials, controlPoints, simulations] = await Promise.all([
    prisma.productionBatch.findMany({
      where: { organizationId, archivedAt: null },
      select: { status: true },
    }),
    prisma.rawMaterial.findMany({
      where: { organizationId, archivedAt: null },
      select: { halalStatus: true },
    }),
    prisma.halalControlPoint.count({ where: { organizationId } }),
    prisma.recallSimulation.findMany({
      where: { organizationId },
      orderBy: { simulatedAt: "desc" },
      take: 1,
      select: { executionTimeMs: true },
    }),
  ]);

  return {
    batches: batches.length,
    releasedBatches: batches.filter((batch) => batch.status === "RELEASED").length,
    rawMaterials: rawMaterials.length,
    validatedRawMaterials: rawMaterials.filter((material) => material.halalStatus === "APPROVED")
      .length,
    controlPoints,
    recallSimulations: simulations.length,
    lastRecallDurationMs: simulations[0]?.executionTimeMs ?? null,
  };
}

export async function loadSettings(organizationId: string): Promise<SettingsData> {
  const [organization, members] = await Promise.all([
    prisma.organizations.findUnique({ where: { id: organizationId } }),
    prisma.users.findMany({
      where: { organizationId, isActive: true, deletedAt: null },
      select: { id: true, name: true, email: true, role: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  return {
    organization: {
      name: organization?.name ?? null,
      country: organization?.country ?? null,
      industry: organization?.industry ?? null,
      industrySize: organization?.industry_size ?? null,
      mhmsMode: organization?.mhmsMode ?? null,
      jakimScheme: organization?.jakimScheme ?? null,
      siteCount: organization?.siteCount ?? null,
      complianceMode: organization?.compliance_mode ?? null,
    },
    members,
  };
}

export async function loadSuperAdmin(): Promise<SuperAdminData> {
  const [organizations, users, demoOrganizations] = await Promise.all([
    prisma.organizations.count(),
    prisma.users.count({ where: { isActive: true, deletedAt: null } }),
    prisma.organizations.count({ where: { isDemo: true } }),
  ]);

  return { organizations, users, demoOrganizations };
}

export async function loadAlertsPage(organizationId: string) {
  return getAlertSummary(organizationId);
}

export async function loadCalendarPage(organizationId: string) {
  const deadlines = await buildUpcomingDeadlines(organizationId, 180);
  return deadlines.deadlines;
}
