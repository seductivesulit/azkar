import { prisma } from "@/lib/db";
import {
  ALERT_TYPES,
  ALERT_TYPE_ROUTES,
  emptyAlertStats,
  type Alert,
  type AlertType,
} from "@/lib/domain/alerts";

const DAY_MS = 24 * 60 * 60 * 1000;

export interface OrganizationWithPlan {
  id: string;
  name: string;
  slug: string | null;
  country: string | null;
  industry_size: string | null;
  industryCategory: string | null;
  compliance_mode: string | null;
  mhmsMode: string | null;
  hasRating: string | null;
  jakimScheme: string | null;
  brandEstablishmentCount: number | null;
  siteCount: number | null;
  halalExecutiveId: string | null;
  hasHeHistory: boolean;
  pricingPlan: string | null;
  maxUsers: number | null;
  maxSites: number | null;
  supplierPortalEnabled: boolean | null;
  active_certificate_count: number | null;
  isDemo: boolean | null;
  isEarlyAccess: boolean | null;
}

export async function getOrganization(
  organizationId: string,
): Promise<OrganizationWithPlan | null> {
  if (!organizationId) return null;
  const organization = await prisma.organizations.findUnique({ where: { id: organizationId } });
  if (!organization) return null;

  const heHistory = await prisma.audit_logs.findFirst({
    where: { organizationId, action: { in: ["HE_DESIGNATED", "HE_REMOVED"] } },
    select: { id: true },
  });

  return {
    ...organization,
    hasHeHistory: Boolean(heHistory),
  } as OrganizationWithPlan;
}

export interface SubscriptionSummary {
  plan: string | null;
  status: string | null;
  billingMethod: string | null;
  trialEndsAt: Date | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: string | null;
  /**
   * Clock-derived values are resolved in the data layer. React forbids reading
   * the wall clock during render, so the banner consumes these pre-computed
   * figures instead of calling `Date.now()` itself.
   */
  trialDaysRemaining: number | null;
  trialDaysElapsed: number | null;
  periodEnded: boolean;
}

/** Whole days from `from` until `target`; 0 once the target has passed. */
function daysBetween(from: number, target: number): number {
  const remaining = target - from;
  return remaining <= 0 ? 0 : Math.ceil(remaining / DAY_MS);
}

export async function getSubscription(organizationId: string): Promise<SubscriptionSummary | null> {
  if (!organizationId) return null;
  const subscription = await prisma.subscription.findFirst({
    where: { organizationId },
    orderBy: { createdAt: "desc" },
  });
  if (!subscription) return null;

  const now = Date.now();
  const trialEndsAtMs = subscription.trialEndsAt?.getTime() ?? null;
  const periodEndMs = subscription.currentPeriodEnd
    ? new Date(subscription.currentPeriodEnd).getTime()
    : null;

  return {
    plan: subscription.plan,
    status: subscription.status,
    billingMethod: subscription.billingMethod,
    trialEndsAt: subscription.trialEndsAt,
    currentPeriodEnd: subscription.currentPeriodEnd,
    cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
    trialDaysRemaining: trialEndsAtMs === null ? null : daysBetween(now, trialEndsAtMs),
    trialDaysElapsed: trialEndsAtMs === null ? null : Math.floor((now - trialEndsAtMs) / DAY_MS),
    periodEnded: periodEndMs === null ? false : periodEndMs <= now,
  };
}

export interface AlertSummary {
  alerts: Alert[];
  stats: ReturnType<typeof emptyAlertStats>;
}

function alert(
  id: string,
  type: AlertType,
  priority: Alert["priority"],
  title: string,
  description: string,
  link: string,
  metadata?: Record<string, unknown>,
): Alert {
  return {
    id,
    type,
    priority,
    title,
    description,
    link: link || ALERT_TYPE_ROUTES[type],
    timestamp: new Date().toISOString(),
    metadata,
  };
}

/**
 * Derives the organisation alert feed from live records. The taxonomy mirrors
 * the 22 alert types enumerated by the production `/api/alerts` endpoint.
 */
export async function getAlertSummary(organizationId: string): Promise<AlertSummary> {
  const stats = emptyAlertStats();
  const alerts: Alert[] = [];

  if (!organizationId) return { alerts, stats };

  const now = Date.now();
  const in90Days = new Date(now + 90 * DAY_MS);

  const [certificates, documents, suppliers, ncrs, manual, policy, meetings, reviews] =
    await Promise.all([
      prisma.certificates.findMany({
        where: { organizationId, archivedAt: null, status: "ACTIVE" },
        select: { id: true, number: true, expiresAt: true },
      }),
      prisma.documents.findMany({
        where: { organizationId, deletedAt: null },
        select: { id: true, name: true, expiresAt: true },
      }),
      prisma.suppliers.findMany({
        where: { organizationId, archivedAt: null },
        select: { id: true, name: true, approvalStatus: true },
      }),
      prisma.ncrs.findMany({
        where: { organizationId, archivedAt: null, status: { in: ["OPEN", "IN_PROGRESS"] } },
        select: { id: true, ncrNumber: true, dueDate: true, assignedTo: true, severity: true },
      }),
      prisma.hasManual.findFirst({
        where: { organizationId, archivedAt: null },
        select: { id: true, status: true },
      }),
      prisma.halalPolicy.findFirst({
        where: { organizationId, archivedAt: null },
        select: { id: true, status: true },
      }),
      prisma.committeeMeeting.findMany({
        where: { organizationId },
        select: { id: true, date: true, status: true },
      }),
      prisma.hasReview.findMany({
        where: { organizationId },
        select: { id: true, reviewDate: true },
      }),
    ]);

  const currentYear = new Date().getFullYear();
  const reviewsThisYear = reviews.filter(
    (review) => review.reviewDate && review.reviewDate.getFullYear() === currentYear,
  ).length;
  const lastReviewDate = reviews
    .map((review) => review.reviewDate)
    .filter((value): value is Date => value !== null)
    .sort((a, b) => b.getTime() - a.getTime())[0];

  for (const certificate of certificates) {
    if (!certificate.expiresAt) continue;
    const expiresIn = certificate.expiresAt.getTime() - now;
    if (expiresIn <= 30 * DAY_MS) {
      const days = Math.ceil(expiresIn / DAY_MS);
      alerts.push(
        alert(
          `certificate-expiring-${certificate.id}`,
          "certificate_expiring",
          days <= 7 ? "urgent" : days <= 30 ? "high" : "warning",
          `Halal certificate expiring soon: ${certificate.number ?? certificate.id}`,
          `${days} day(s) until expiry`,
          "/certificates",
          { days, certificateId: certificate.id },
        ),
      );
    }
  }

  for (const document of documents) {
    if (!document.expiresAt) continue;
    if (document.expiresAt.getTime() <= now) {
      alerts.push(
        alert(
          `document-expired-${document.id}`,
          "document_expired",
          "high",
          `Expired document: ${document.name}`,
          "The document is past its validity or retention date",
          "/documents",
          { documentId: document.id },
        ),
      );
    }
  }

  for (const supplier of suppliers) {
    if (supplier.approvalStatus === "PENDING" || supplier.approvalStatus === "UNDER_REVIEW") {
      alerts.push(
        alert(
          `supplier-pending-${supplier.id}`,
          "supplier_pending",
          "warning",
          `Supplier pending approval: ${supplier.name}`,
          "A supplier is awaiting Halal approval",
          "/suppliers/requests/review",
          { supplierId: supplier.id },
        ),
      );
    }
  }

  for (const ncr of ncrs) {
    if (ncr.dueDate && ncr.dueDate.getTime() < now) {
      alerts.push(
        alert(
          `ncr-overdue-${ncr.id}`,
          "ncr_overdue",
          ncr.severity === "CRITICAL" ? "urgent" : "high",
          `Overdue NCR: ${ncr.ncrNumber ?? ncr.id}`,
          "The corrective action is past its due date",
          "/ncrs",
          { ncrId: ncr.id },
        ),
      );
    } else if (ncr.assignedTo) {
      alerts.push(
        alert(
          `ncr-assigned-${ncr.id}`,
          "ncr_assigned",
          "info",
          `Assigned NCR: ${ncr.ncrNumber ?? ncr.id}`,
          "A non-conformity has been assigned to you",
          "/ncrs",
          { ncrId: ncr.id },
        ),
      );
    }
  }

  if (reviewsThisYear === 0) {
    alerts.push(
      alert(
        `has-review-due-${currentYear}`,
        "has_review_due",
        "high",
        "Annual HAS review required",
        "No HAS review conducted (MHMS §5(10))",
        "/has/review",
        { lastReviewDate: lastReviewDate ? lastReviewDate.toISOString() : null },
      ),
    );
  }

  if (manual && manual.status !== "APPROVED" && manual.status !== "PUBLISHED") {
    alerts.push(
      alert(
        `has-manual-pending-${manual.id}`,
        "has_manual_pending_approval",
        "high",
        "HAS manual not approved",
        "The HAS manual must be approved (MHMS §5(1))",
        "/has/manual",
        { manualId: manual.id },
      ),
    );
  }

  if (policy && policy.status !== "PUBLISHED") {
    alerts.push(
      alert(
        `has-policy-pending-${policy.id}`,
        "has_policy_pending_activation",
        "high",
        "Halal policy not activated",
        "The Halal policy must be signed and communicated (MHMS §5(2))",
        "/has/policy",
        { policyId: policy.id },
      ),
    );
  }

  const meetingDates = meetings
    .map((meeting) => (meeting.date ? new Date(meeting.date) : null))
    .filter((value): value is Date => value !== null && !Number.isNaN(value.getTime()));
  const meetingsThisYear = meetingDates.filter((date) => date.getFullYear() === currentYear).length;
  if (meetingsThisYear < 2) {
    alerts.push(
      alert(
        `has-meeting-overdue-${currentYear}`,
        "has_meeting_overdue",
        "high",
        "Insufficient JKHD meetings",
        `${meetingsThisYear}/2 meetings this year (MHMS §5(4)(l))`,
        "/has/committee/meetings",
        { meetingCount: meetingsThisYear, required: 2 },
      ),
    );
  }

  const nextMeeting = meetingDates
    .filter((date) => date.getTime() > now && date.getTime() <= in90Days.getTime())
    .sort((a, b) => a.getTime() - b.getTime())[0];
  if (nextMeeting) {
    alerts.push(
      alert(
        `has-meeting-upcoming-${nextMeeting.toISOString()}`,
        "has_meeting_upcoming",
        "info",
        "Upcoming JKHD meeting",
        "A committee meeting is scheduled within the next 90 days.",
        "/has/committee/meetings",
        { date: nextMeeting.toISOString() },
      ),
    );
  }

  for (const entry of alerts) {
    stats.total += 1;
    if (entry.priority === "urgent") stats.urgent += 1;
    if (entry.priority === "high") stats.high += 1;
    if (entry.priority === "warning") stats.warning += 1;
    stats.byType[entry.type] = (stats.byType[entry.type] ?? 0) + 1;
  }

  const order: Record<Alert["priority"], number> = { urgent: 0, high: 1, warning: 2, info: 3 };
  alerts.sort((a, b) => order[a.priority] - order[b.priority]);

  return { alerts, stats };
}

export function knownAlertTypeKeys(): string[] {
  return [...ALERT_TYPES];
}
