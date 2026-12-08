import { prisma } from "@/lib/db";
import { getAuthenticatedContext } from "@/lib/auth/guard";
import { hashToken } from "@/lib/auth/password";

type Row = Record<string, unknown>;

export interface InvitationPayload {
  kind: "member" | "organization";
  email: string | null;
  role: string | null;
  organizationName: string | null;
  status: string | null;
  expiresAt: Date | null;
  acceptedAt: Date | null;
}

export interface GuideArticlePayload {
  title: string;
  summary: string | null;
  content: string | null;
  category: string | null;
  mhmsReference: string | null;
}

export interface SharedReadinessPayload {
  title: string;
  overallScore: number | null;
  companyScheme: string | null;
  reportContent: string | null;
  createdAt: Date | null;
}

export interface SupplierPortalPayload {
  status: string | null;
  requestType: string | null;
  dueDate: Date | null;
  expiresAt: Date | null;
  organizationName: string | null;
  recipientEmail: string | null;
  submissions: Row[];
}

export interface PublicCertificatePayload {
  number: string | null;
  type: string | null;
  status: string | null;
  issuedAt: Date | null;
  expiresAt: Date | null;
  siteName: string | null;
  holderName: string | null;
  scope: string | null;
}

/**
 * Resolves an invitation token. Member invitations and organisation
 * invitations use separate tables in the recovered schema.
 */
export async function loadInvitation(token: string): Promise<InvitationPayload | null> {
  const memberInvitation = await prisma.invitation.findFirst({ where: { token } });
  if (memberInvitation) {
    if (
      !memberInvitation.expiresAt ||
      memberInvitation.expiresAt <= new Date() ||
      memberInvitation.acceptedAt
    )
      return null;
    return {
      kind: "member",
      email: memberInvitation.email ?? null,
      role: memberInvitation.role ?? null,
      organizationName: null,
      status: memberInvitation.status ?? null,
      expiresAt: memberInvitation.expiresAt ?? null,
      acceptedAt: memberInvitation.acceptedAt ?? null,
    };
  }

  const organizationInvitation = await prisma.organizationInvitation.findFirst({
    where: { token },
  });
  if (organizationInvitation) {
    if (
      !organizationInvitation.expiresAt ||
      organizationInvitation.expiresAt <= new Date() ||
      organizationInvitation.usedAt
    )
      return null;
    return {
      kind: "organization",
      email: organizationInvitation.email ?? null,
      role: null,
      organizationName: organizationInvitation.organizationName ?? null,
      status: organizationInvitation.status ?? null,
      expiresAt: organizationInvitation.expiresAt ?? null,
      acceptedAt: organizationInvitation.usedAt ?? null,
    };
  }

  return null;
}

export async function loadGuideArticle(slug: string): Promise<GuideArticlePayload | null> {
  const article = await prisma.help_articles.findFirst({ where: { slug, isPublished: true } });
  if (!article) return null;

  return {
    title: article.titleEn ?? article.title ?? slug,
    summary: article.summaryEn ?? article.summary ?? null,
    content: article.contentEn ?? article.content ?? null,
    category: article.category ?? null,
    mhmsReference: article.mhmsReference ?? null,
  };
}

/**
 * Shared readiness reports are addressed by the token embedded in their share
 * link; the record id is accepted as well because AZKAR shares the report id.
 */
export async function loadSharedReadinessReport(
  token: string,
): Promise<SharedReadinessPayload | null> {
  const ctx = await getAuthenticatedContext();
  if (!ctx?.organizationId) return null;
  const report = await prisma.auditReadinessReport.findFirst({
    where: { id: token, organizationId: ctx.organizationId, archivedAt: null },
  });
  if (!report) return null;

  return {
    title: "Halal readiness report",
    overallScore: report.overallScore ?? null,
    companyScheme: report.companyScheme ?? null,
    reportContent: report.reportContent ?? null,
    createdAt: report.createdAt ?? null,
  };
}

export async function loadSupplierPortal(token: string): Promise<SupplierPortalPayload | null> {
  const portalToken = await prisma.supplierPortalToken.findFirst({
    where: { tokenHash: hashToken(token), revokedAt: null, expiresAt: { gt: new Date() } },
  });
  if (!portalToken) return null;

  const request = portalToken.requestId
    ? await prisma.supplierDocumentRequest.findFirst({ where: { id: portalToken.requestId } })
    : null;

  const organization = request?.organizationId
    ? await prisma.organizations.findFirst({ where: { id: request.organizationId } })
    : null;

  const submissions = request
    ? await prisma.supplierSubmission.findMany({ where: { requestId: request.id } })
    : [];

  return {
    status: request?.status ?? null,
    requestType: request?.type ?? null,
    dueDate: request?.dueDate ?? null,
    expiresAt: portalToken.expiresAt ?? null,
    organizationName: organization?.name ?? null,
    recipientEmail: request?.recipientEmail ?? null,
    submissions: submissions as unknown as Row[],
  };
}

export async function loadPublicCertificate(id: string): Promise<PublicCertificatePayload | null> {
  const ctx = await getAuthenticatedContext();
  if (!ctx?.organizationId) return null;
  const certificate = await prisma.certificates.findFirst({
    where: { organizationId: ctx.organizationId, OR: [{ id }, { number: id }], archivedAt: null },
  });
  if (!certificate) return null;

  const organization = certificate.organizationId
    ? await prisma.organizations.findFirst({ where: { id: certificate.organizationId } })
    : null;

  return {
    number: certificate.number ?? null,
    type: certificate.type ?? null,
    status: certificate.status ?? null,
    issuedAt: certificate.issuedAt ?? null,
    expiresAt: certificate.expiresAt ?? null,
    siteName: certificate.siteName ?? null,
    holderName: organization?.name ?? null,
    scope: certificate.scope ?? null,
  };
}
