import { prisma } from "@/lib/db";
import {
  computeReadiness,
  weightedScore,
  PILLAR_WEIGHTS,
  type CompliancePillar,
  type ReadinessRecommendation,
} from "@/lib/domain/compliance";
import { deriveEffectiveRegime } from "@/lib/domain/regime";
import { parseStepFlag } from "@/lib/domain/onboarding";
import type { DocumentType } from "@prisma/client";

const DAY_MS = 24 * 60 * 60 * 1000;

export interface DashboardStats {
  certificates: {
    total: number;
    active: number;
    expired: number;
    expiringSoon: number;
    suspended: number;
    revoked: number;
    archived: number;
    byStatus: Record<string, number>;
    weekOverWeek: number;
  };
  documents: {
    total: number;
    byType: Record<string, number>;
    byCategory: Record<string, number>;
    weekOverWeek: number;
  };
  audits: { total: number; completed: number; inProgress: number };
  ncrs: {
    total: number;
    open: number;
    closed: number;
    bySeverity: Record<string, number>;
    weekOverWeek: number;
  };
  suppliers: {
    total: number;
    qualified: number;
    pending: number;
    underReview: number;
    suspended: number;
    rejected: number;
    byApprovalStatus: Record<string, number>;
    weekOverWeek: number;
  };
  ncrTrend: TrendBlock;
  ncrTrend90d: TrendBlock;
  documentCoverage: {
    system: string;
    total: number;
    coverageRatio: number;
    expiringIn30Days: number;
    byRequirement: Array<{ label: string; count: number; required: boolean; status: string }>;
  };
  certificateHealth: { nextExpiry: string | null };
  complianceScore: number | null;
  certificateAlerts: { noEligibleRecipient: boolean };
}

export interface TrendBlock {
  critical: { current: number; previous: number; delta: number };
  major: { current: number; previous: number; delta: number };
  minor: { current: number; previous: number; delta: number };
  observation: { current: number; previous: number; delta: number };
  resolutionRate: { current: number; previous: number; target: number };
}

const DOCUMENT_REQUIREMENTS: Array<{ label: string; key: DocumentType; required: boolean }> = [
  { label: "Manuel HAS", key: "HAS_MANUAL", required: true },
  { label: "Rapport d'Audit", key: "AUDIT_REPORT", required: true },
  { label: "Analyse Laboratoire", key: "LABORATORY_ANALYSIS", required: true },
  { label: "Certificat Halal", key: "HALAL_CERTIFICATE", required: false },
  { label: "Enregistrement Sertu", key: "SERTU_RECORD", required: false },
  { label: "Spécification Ingrédient", key: "INGREDIENT_SPEC", required: false },
];

function emptyTrend(): TrendBlock {
  const series = () => ({ current: 0, previous: 0, delta: 0 });
  return {
    critical: series(),
    major: series(),
    minor: series(),
    observation: series(),
    resolutionRate: { current: 0, previous: 0, target: 80 },
  };
}

function countBy<T extends Record<string, unknown>>(
  items: T[],
  key: keyof T,
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const item of items) {
    const value = item[key];
    if (value === null || value === undefined) continue;
    const label = String(value);
    counts[label] = (counts[label] ?? 0) + 1;
  }
  return counts;
}

export async function buildDashboardStats(organizationId: string): Promise<DashboardStats> {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * DAY_MS);
  const monthAgo = new Date(now.getTime() - 90 * DAY_MS);
  const in30Days = new Date(now.getTime() + 30 * DAY_MS);

  const [certificates, documents, audits, ncrs, suppliers] = await Promise.all([
    prisma.certificates.findMany({
      where: { organizationId },
      select: { status: true, expiresAt: true, createdAt: true },
    }),
    prisma.documents.findMany({
      where: { organizationId },
      select: { type: true, category: true, expiresAt: true, createdAt: true },
    }),
    prisma.audits.findMany({
      where: { organizationId },
      select: { status: true, createdAt: true },
    }),
    prisma.ncrs.findMany({
      where: { organizationId },
      select: {
        status: true,
        severity: true,
        createdAt: true,
        resolvedAt: true,
        identifiedAt: true,
      },
    }),
    prisma.suppliers.findMany({
      where: { organizationId },
      select: { approvalStatus: true, createdAt: true },
    }),
  ]);

  const activeCertificates = certificates.filter((item) => item.status === "ACTIVE");
  const expiringSoon = activeCertificates.filter(
    (item) => item.expiresAt && item.expiresAt.getTime() <= in30Days.getTime(),
  );
  const certificateByStatus = countBy(certificates, "status");
  const documentByType = countBy(documents, "type");
  const documentByCategory = countBy(documents, "category");
  const ncrBySeverity = countBy(ncrs, "severity");
  const supplierByApproval = countBy(suppliers, "approvalStatus");

  const weekCount = (items: { createdAt: Date | null }[]) =>
    items.filter((item) => item.createdAt && item.createdAt.getTime() >= weekAgo.getTime()).length;

  const ncrTrend = emptyTrend();
  const ncrTrend90d = emptyTrend();
  for (const ncr of ncrs) {
    const severity = (ncr.severity ?? "MINOR").toLowerCase() as keyof TrendBlock;
    if (!(severity in ncrTrend)) continue;
    const identifiedAt = ncr.identifiedAt ?? ncr.createdAt;
    if (identifiedAt && identifiedAt.getTime() >= weekAgo.getTime()) {
      ncrTrend[severity].current += 1;
    }
    if (identifiedAt && identifiedAt.getTime() >= monthAgo.getTime()) {
      ncrTrend90d[severity].current += 1;
    }
  }
  const resolvedLast30 = ncrs.filter(
    (ncr) => ncr.resolvedAt && ncr.resolvedAt.getTime() >= monthAgo.getTime(),
  ).length;
  const openedLast30 = ncrs.filter((ncr) => {
    const identifiedAt = ncr.identifiedAt ?? ncr.createdAt;
    return identifiedAt && identifiedAt.getTime() >= monthAgo.getTime();
  }).length;
  ncrTrend90d.resolutionRate.current =
    openedLast30 > 0 ? Math.min(100, Math.round((resolvedLast30 / openedLast30) * 100)) : 0;

  const byRequirement = DOCUMENT_REQUIREMENTS.map((requirement) => {
    const count = documents.filter((document) => document.type === requirement.key).length;
    return {
      label: requirement.label,
      count,
      required: requirement.required,
      status: count === 0 ? (requirement.required ? "MISSING" : "EMPTY") : "PRESENT",
    };
  });

  const covered = byRequirement.filter((requirement) => requirement.count > 0).length;
  const coverageRatio = Math.round((covered / byRequirement.length) * 100);

  const nextExpiry = activeCertificates
    .map((certificate) => certificate.expiresAt)
    .filter((value): value is Date => Boolean(value))
    .sort((a, b) => a.getTime() - b.getTime())[0];

  const completedAudits = audits.filter(
    (audit) => audit.status === "COMPLETED" || audit.status === "CLOSED",
  ).length;
  const inProgressAudits = audits.filter((audit) => audit.status === "IN_PROGRESS").length;
  const openNcrs = ncrs.filter(
    (ncr) => ncr.status === "OPEN" || ncr.status === "IN_PROGRESS",
  ).length;
  const closedNcrs = ncrs.filter((ncr) => ncr.status === "CLOSED").length;

  return {
    certificates: {
      total: certificates.length,
      active: activeCertificates.length,
      expired: certificateByStatus.EXPIRED ?? 0,
      expiringSoon: expiringSoon.length,
      suspended: certificateByStatus.SUSPENDED ?? 0,
      revoked: certificateByStatus.REVOKED ?? 0,
      archived: certificateByStatus.ARCHIVED ?? 0,
      byStatus: certificateByStatus,
      weekOverWeek: weekCount(certificates),
    },
    documents: {
      total: documents.length,
      byType: documentByType,
      byCategory: documentByCategory,
      weekOverWeek: weekCount(documents),
    },
    audits: { total: audits.length, completed: completedAudits, inProgress: inProgressAudits },
    ncrs: {
      total: ncrs.length,
      open: openNcrs,
      closed: closedNcrs,
      bySeverity: {
        MINOR: ncrBySeverity.MINOR ?? 0,
        MAJOR: ncrBySeverity.MAJOR ?? 0,
        CRITICAL: ncrBySeverity.CRITICAL ?? 0,
      },
      weekOverWeek: weekCount(ncrs),
    },
    suppliers: {
      total: suppliers.length,
      qualified: supplierByApproval.APPROVED ?? 0,
      pending: supplierByApproval.PENDING ?? 0,
      underReview: supplierByApproval.UNDER_REVIEW ?? 0,
      suspended: supplierByApproval.SUSPENDED ?? 0,
      rejected: supplierByApproval.REJECTED ?? 0,
      byApprovalStatus: supplierByApproval,
      weekOverWeek: weekCount(suppliers),
    },
    ncrTrend,
    ncrTrend90d,
    documentCoverage: {
      system: "HAS",
      total: documents.length,
      coverageRatio,
      expiringIn30Days: documents.filter(
        (document) => document.expiresAt && document.expiresAt.getTime() <= in30Days.getTime(),
      ).length,
      byRequirement,
    },
    certificateHealth: { nextExpiry: nextExpiry ? nextExpiry.toISOString() : null },
    complianceScore: null,
    certificateAlerts: { noEligibleRecipient: false },
  };
}

export async function buildReadiness(organizationId: string) {
  const now = new Date(),
    yearStart = new Date(now.getFullYear(), 0, 1);
  const [
    certificates,
    documents,
    audits,
    suppliers,
    rawMaterials,
    batches,
    usages,
    distributions,
    personnel,
    trainingRecords,
    manual,
    ihcs,
    policy,
    ncrs,
    organization,
  ] = await Promise.all([
    prisma.certificates.findMany({
      where: { organizationId, archivedAt: null },
      select: { status: true, expiresAt: true },
    }),
    prisma.documents.findMany({
      where: { organizationId, deletedAt: null, archivedAt: null },
      select: {
        approvalStatus: true,
        approvedAt: true,
        fileUrl: true,
        filePath: true,
        expiresAt: true,
        isTemplate: true,
      },
    }),
    prisma.audits.findMany({
      where: {
        organizationId,
        archivedAt: null,
        type: "INTERNAL",
        status: { in: ["COMPLETED", "CLOSED"] },
      },
      select: { completedAt: true, completedDate: true, location: true },
    }),
    prisma.suppliers.findMany({
      where: { organizationId, archivedAt: null },
      select: { approvalStatus: true },
    }),
    prisma.rawMaterial.findMany({
      where: { organizationId, archivedAt: null },
      select: { halalStatus: true },
    }),
    prisma.productionBatch.findMany({
      where: { organizationId, archivedAt: null },
      select: { id: true, status: true },
    }),
    prisma.rawMaterialUsage.findMany({
      where: { organizationId },
      select: {
        productionBatchId: true,
        rawMaterialId: true,
        batchNumber: true,
        quantityUsed: true,
      },
    }),
    prisma.batchDistribution.findMany({
      where: { organizationId },
      select: { productionBatchId: true, quantityDistributed: true, distributionDate: true },
    }),
    prisma.personnel.findMany({ where: { organizationId, deletedAt: null }, select: { id: true } }),
    prisma.trainingRecord.findMany({
      where: { organizationId },
      select: { personnelId: true, attended: true, assessmentPassed: true },
    }),
    prisma.hasManual.findFirst({
      where: { organizationId, archivedAt: null, status: { in: ["APPROVED", "PUBLISHED"] } },
      select: { status: true },
    }),
    prisma.ihcsManual.findFirst({
      where: { organizationId, archivedAt: null, status: { in: ["APPROVED", "PUBLISHED"] } },
      select: { status: true },
    }),
    prisma.halalPolicy.findFirst({
      where: { organizationId, archivedAt: null, status: "PUBLISHED" },
      select: { status: true },
    }),
    prisma.ncrs.count({
      where: {
        organizationId,
        archivedAt: null,
        severity: "CRITICAL",
        status: { notIn: ["VERIFIED", "CLOSED", "ARCHIVED"] },
      },
    }),
    prisma.organizations.findUnique({
      where: { id: organizationId },
      select: {
        mhmsMode: true,
        jakimScheme: true,
        industryCategory: true,
        brandEstablishmentCount: true,
        siteCount: true,
      },
    }),
  ]);
  const regime = organization ? deriveEffectiveRegime(organization) : "HAS";
  const requiredAudits = regime === "IHCS" ? 0 : Math.max(1, organization?.siteCount ?? 1);
  const completedSites = new Set(
    audits
      .filter((a) => {
        const date = a.completedAt ?? a.completedDate;
        return date && date >= yearStart && date <= now && a.location?.trim();
      })
      .map((a) => a.location!.trim().toLowerCase()),
  );
  const ids = new Set(personnel.map((p) => p.id));
  const trainedPersonnel = new Set(
    trainingRecords
      .filter(
        (r) =>
          r.personnelId &&
          ids.has(r.personnelId) &&
          r.attended === true &&
          parseStepFlag(r.assessmentPassed),
      )
      .map((r) => r.personnelId),
  ).size;
  const validDocuments = documents.filter((d) => !d.isTemplate);
  const approved = validDocuments.filter(
    (d) =>
      d.approvalStatus === "APPROVED" &&
      d.approvedAt &&
      (d.fileUrl || d.filePath) &&
      (!d.expiresAt || d.expiresAt >= now),
  ).length;
  const linkedInputs = new Set(
    usages
      .filter(
        (u) => u.productionBatchId && u.rawMaterialId && u.batchNumber && (u.quantityUsed ?? 0) > 0,
      )
      .map((u) => u.productionBatchId),
  );
  const linkedDispatches = new Set(
    distributions
      .filter((u) => u.productionBatchId && u.distributionDate && (u.quantityDistributed ?? 0) > 0)
      .map((u) => u.productionBatchId),
  );
  const traced = batches.filter(
    (b) => linkedInputs.has(b.id) && (b.status !== "RELEASED" || linkedDispatches.has(b.id)),
  ).length;
  const readiness = computeReadiness({
    activeCertificates: certificates.filter(
      (c) => c.status === "ACTIVE" && c.expiresAt && c.expiresAt >= now,
    ).length,
    certificateTrackingApplicable: certificates.length > 0,
    approvedDocuments: approved,
    requiredDocuments: validDocuments.length,
    completedAudits: Math.min(completedSites.size, requiredAudits),
    requiredAudits,
    approvedSuppliers: suppliers.filter((x) => x.approvalStatus === "APPROVED").length,
    totalSuppliers: suppliers.length,
    validatedRawMaterials: rawMaterials.filter((x) => x.halalStatus === "APPROVED").length,
    totalRawMaterials: rawMaterials.length,
    tracedBatches: traced,
    totalBatches: batches.length,
    hasManualApproved: Boolean(regime === "IHCS" ? ihcs : manual),
    halalPolicyActive: Boolean(policy),
    trainedPersonnel,
    totalPersonnel: personnel.length,
    openBlockingNcrs: ncrs,
  });
  return { ...readiness, effectiveRegime: regime };
}

export interface Deadline {
  id: string;
  type: string;
  title: string;
  date: string;
  daysUntil: number;
  severity: string;
  link: string;
}

export async function buildUpcomingDeadlines(organizationId: string, horizonDays = 90) {
  const now = Date.now();
  const horizon = new Date(now + horizonDays * DAY_MS);
  const deadlines: Deadline[] = [];

  const [certificates, audits, training, personnel] = await Promise.all([
    prisma.certificates.findMany({
      where: { organizationId, archivedAt: null, expiresAt: { gte: new Date(now), lte: horizon } },
      select: { id: true, number: true, expiresAt: true },
    }),
    prisma.audits.findMany({
      where: {
        organizationId,
        archivedAt: null,
        scheduledDate: { gte: new Date(now), lte: horizon },
      },
      select: { id: true, auditNumber: true, scheduledDate: true },
    }),
    prisma.halalTraining.findMany({
      where: { organizationId, expiresAt: { gte: new Date(now), lte: horizon } },
      select: { id: true, title: true, expiresAt: true },
    }),
    prisma.personnel.findMany({
      where: { organizationId, deletedAt: null, heExpiresAt: { gte: new Date(now), lte: horizon } },
      select: { id: true, fullName: true, heExpiresAt: true },
    }),
  ]);

  const push = (entry: Omit<Deadline, "daysUntil">) => {
    const daysUntil = Math.ceil((new Date(entry.date).getTime() - now) / DAY_MS);
    deadlines.push({ ...entry, daysUntil });
  };

  for (const certificate of certificates) {
    if (!certificate.expiresAt) continue;
    push({
      id: `certificate-${certificate.id}`,
      type: "certificate_expiry",
      title: `Certificate ${certificate.number ?? certificate.id} expires`,
      date: certificate.expiresAt.toISOString(),
      severity: "warning",
      link: "/certificates",
    });
  }
  for (const audit of audits) {
    if (!audit.scheduledDate) continue;
    push({
      id: `audit-${audit.id}`,
      type: "audit_scheduled",
      title: `Audit ${audit.auditNumber ?? audit.id} scheduled`,
      date: audit.scheduledDate.toISOString(),
      severity: "info",
      link: "/audits",
    });
  }
  for (const record of training) {
    if (!record.expiresAt) continue;
    push({
      id: `training-${record.id}`,
      type: "training_expiry",
      title: `Training expires: ${record.title}`,
      date: record.expiresAt.toISOString(),
      severity: "warning",
      link: "/has/training",
    });
  }
  for (const worker of personnel) {
    if (!worker.heExpiresAt) continue;
    push({
      id: `personnel-${worker.id}`,
      type: "he_expiry",
      title: `Halal Executive role expires: ${worker.fullName}`,
      date: worker.heExpiresAt.toISOString(),
      severity: "critical",
      link: "/personnel",
    });
  }

  deadlines.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return { deadlines, total: deadlines.length, horizonDays };
}

export async function buildExpiringCertificates(organizationId: string) {
  const now = Date.now();
  const certificates = await prisma.certificates.findMany({
    where: {
      organizationId,
      archivedAt: null,
      status: "ACTIVE",
      expiresAt: { gte: new Date(now - 30 * DAY_MS), lte: new Date(now + 90 * DAY_MS) },
    },
    select: {
      id: true,
      number: true,
      siteName: true,
      expiresAt: true,
      type: true,
      status: true,
      organizationId: true,
    },
    orderBy: { expiresAt: "asc" },
  });

  const stats = { critical: 0, warning: 0, info: 0 };
  const list = certificates.map((certificate) => {
    const daysRemaining = certificate.expiresAt
      ? Math.ceil((certificate.expiresAt.getTime() - now) / DAY_MS)
      : null;
    const bucket =
      daysRemaining !== null && daysRemaining <= 7
        ? "critical"
        : daysRemaining !== null && daysRemaining <= 30
          ? "warning"
          : "info";
    stats[bucket as keyof typeof stats] += 1;
    return { ...certificate, daysRemaining, bucket };
  });

  return { certificates: list, total: list.length, stats };
}

export async function buildTimeline(organizationId: string, period: string) {
  const days = period === "90D" ? 90 : period === "12M" ? 365 : 30;
  const now = new Date();
  const start = new Date(now.getTime() - (days - 1) * DAY_MS);

  const [certificates, documents, ncrs] = await Promise.all([
    prisma.certificates.findMany({
      where: { organizationId, createdAt: { gte: start } },
      select: { createdAt: true },
    }),
    prisma.documents.findMany({
      where: { organizationId, createdAt: { gte: start } },
      select: { createdAt: true },
    }),
    prisma.ncrs.findMany({
      where: { organizationId, identifiedAt: { gte: start } },
      select: { identifiedAt: true, resolvedAt: true },
    }),
  ]);

  const bucket = new Map<
    string,
    { certificates: number; documents: number; ncrs: number; ncrsResolved: number }
  >();
  for (let index = 0; index < days; index += 1) {
    const date = new Date(start.getTime() + index * DAY_MS);
    bucket.set(date.toISOString().slice(0, 10), {
      certificates: 0,
      documents: 0,
      ncrs: 0,
      ncrsResolved: 0,
    });
  }

  const key = (value: Date | null) => value?.toISOString().slice(0, 10);
  for (const certificate of certificates) {
    const entry = bucket.get(key(certificate.createdAt) ?? "");
    if (entry) entry.certificates += 1;
  }
  for (const document of documents) {
    const entry = bucket.get(key(document.createdAt) ?? "");
    if (entry) entry.documents += 1;
  }
  for (const ncr of ncrs) {
    const opened = bucket.get(key(ncr.identifiedAt) ?? "");
    if (opened) opened.ncrs += 1;
    const resolved = bucket.get(key(ncr.resolvedAt) ?? "");
    if (resolved) resolved.ncrsResolved += 1;
  }

  const data = [...bucket.entries()].map(([month, values]) => ({ month, ...values }));

  return { data, period };
}

export interface BiannualStatus {
  year: number;
  size: string;
  audits: unknown[];
  cyclesWithAudits: Array<{
    cycle: number;
    label: string;
    period: string;
    minMonth: number;
    maxMonth: number;
    dueDateMonth: number;
    audit: unknown;
  }>;
  hasEverAudited: boolean;
  isCompliant: boolean;
  perSiteAssessable: boolean;
  siteCount: number | null;
  requiredCount: number;
  completedCount: number;
  missingCount: number;
  audit1: unknown;
  audit2: unknown;
  nextDueDate: string;
  daysUntilDue: number;
  tracking: unknown;
  message: string;
}

export async function buildBiannualStatus(organizationId: string): Promise<BiannualStatus> {
  const now = new Date(),
    year = now.getFullYear();
  const organization = await prisma.organizations.findUnique({
    where: { id: organizationId },
    select: {
      industry_size: true,
      siteCount: true,
      mhmsMode: true,
      jakimScheme: true,
      industryCategory: true,
      brandEstablishmentCount: true,
    },
  });
  const regime = organization ? deriveEffectiveRegime(organization) : "HAS";
  const audits = await prisma.audits.findMany({
    where: { organizationId, archivedAt: null, type: "INTERNAL" },
    select: {
      id: true,
      auditNumber: true,
      status: true,
      completedAt: true,
      completedDate: true,
      scheduledDate: true,
      auditCycleNumber: true,
      location: true,
    },
  });
  const siteCount = organization?.siteCount ?? null;
  const requiredCount = regime === "IHCS" ? 0 : Math.max(1, siteCount ?? 1);
  const completed = audits.filter((a) => {
    const date = a.completedAt ?? a.completedDate;
    return (
      (a.status === "COMPLETED" || a.status === "CLOSED") &&
      date &&
      date.getFullYear() === year &&
      date <= now &&
      a.location?.trim()
    );
  });
  const locations = new Set(completed.map((a) => a.location!.trim().toLowerCase()));
  const completedCount = Math.min(requiredCount, locations.size);
  const perSiteAssessable = regime !== "IHCS" && siteCount === 1;
  const nextDue = new Date(year, 11, 31);
  const cycles = requiredCount
    ? [
        {
          cycle: 1,
          label: "Annual minimum",
          period: "January–December",
          minMonth: 0,
          maxMonth: 11,
          dueDateMonth: 11,
          audit: completed[0] ?? null,
        },
      ]
    : [];
  return {
    year,
    size: organization?.industry_size ?? "UNDETERMINED",
    audits: completed,
    cyclesWithAudits: cycles,
    hasEverAudited: audits.length > 0,
    isCompliant: perSiteAssessable && completedCount >= requiredCount,
    perSiteAssessable,
    siteCount,
    requiredCount,
    completedCount,
    missingCount: Math.max(0, requiredCount - completedCount),
    audit1: completed[0] ?? null,
    audit2: completed[1] ?? null,
    nextDueDate: nextDue.toISOString(),
    daysUntilDue: Math.ceil((nextDue.getTime() - now.getTime()) / DAY_MS),
    tracking: null,
    message:
      regime === "IHCS"
        ? "IHCS: review any scheme-specific audit obligations and internal audit plan."
        : completedCount +
          "/" +
          requiredCount +
          " site audit records for " +
          year +
          ". MHMS 2020 §5(5)(b) annual minimum; Appendix D sample SOP uses six-month planning. Verify site identity and applicable additional requirements.",
  };
}

export interface ComplianceScorePayload {
  effectiveRegime: string;
  score: number | null;
  rawScore: number | null;
  potentialScore: number | null;
  status: "NO_DATA" | "COMPUTED";
  grade: string | null;
  cappedBy: string | null;
  pillars: Array<{ key: CompliancePillar; score: number; weight: number }>;
  topActions: ReadinessRecommendation[];
  jakimPenalties: unknown[];
  provisional: boolean | null;
}

export async function buildComplianceScore(
  organizationId: string,
): Promise<ComplianceScorePayload> {
  const readiness = await buildReadiness(organizationId);
  return {
    effectiveRegime: readiness.effectiveRegime,
    score: readiness.score,
    rawScore: Math.round(weightedScore(readiness.scoreBreakdown, readiness.neutralizedPillars)),
    potentialScore: Math.round(
      weightedScore(readiness.scoreBreakdown, readiness.neutralizedPillars),
    ),
    status: "COMPUTED",
    grade: readiness.level,
    cappedBy: readiness.levelBlocked ? "OPEN_CRITICAL_NCR" : null,
    pillars: (Object.keys(readiness.scoreBreakdown) as CompliancePillar[]).map((pillar) => ({
      key: pillar,
      score: readiness.scoreBreakdown[pillar],
      weight: readiness.neutralizedPillars.includes(pillar) ? 0 : PILLAR_WEIGHTS[pillar],
    })),
    topActions: readiness.recommendations,
    jakimPenalties: [],
    provisional: true,
  };
}

/**
 * The score history is backed by `ComplianceScoreSnapshot`; the recovered
 * model stores the capture instant in `createdAt` and the regime in
 * `capturedFor`.
 */
export async function buildScoreHistory(organizationId: string) {
  const snapshots = await prisma.complianceScoreSnapshot.findMany({
    where: { organizationId },
    orderBy: { createdAt: "desc" },
    take: 30,
    select: {
      id: true,
      score: true,
      grade: true,
      createdAt: true,
      capturedFor: true,
      rawScore: true,
      cappedBy: true,
      pillars: true,
    },
  });

  return {
    windowDays: 30,
    snapshots: snapshots.map((snapshot) => ({
      id: snapshot.id,
      score: snapshot.score,
      grade: snapshot.grade,
      capturedAt: snapshot.createdAt?.toISOString() ?? null,
      effectiveRegime: snapshot.capturedFor,
      rawScore: snapshot.rawScore,
      cappedBy: snapshot.cappedBy,
      pillars: snapshot.pillars ? JSON.parse(snapshot.pillars) : null,
    })),
    markers: [] as unknown[],
    trackingSince: snapshots[snapshots.length - 1]?.createdAt?.toISOString() ?? null,
    capturedDays: snapshots.length,
  };
}
