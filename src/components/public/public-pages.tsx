import Link from "next/link";
import {
  Alert,
  Badge,
  ButtonLink,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/primitives";
import { formatValue, statusTone } from "@/components/registry/format";
import type {
  GuideArticlePayload,
  InvitationPayload,
  PublicCertificatePayload,
  SharedReadinessPayload,
  SupplierPortalPayload,
} from "@/lib/data/public-pages";

function formatDate(value: Date | string | null): string {
  if (!value) return "—";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toISOString().slice(0, 10);
}

export function InvitationPage({ invitation }: { invitation: InvitationPayload }) {
  const expired = invitation.expiresAt ? new Date(invitation.expiresAt) < new Date() : false;
  const accepted = Boolean(invitation.acceptedAt) || invitation.status === "ACCEPTED";

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-tq-ink">Accept the invitation</h1>
        <p className="mt-1 text-sm text-tq-mut">
          {invitation.kind === "organization"
            ? "You have been invited to create an organisation on AZKAR."
            : "You have been invited to join an organisation on AZKAR."}
        </p>
      </div>

      {expired ? (
        <Alert tone="danger">This invitation link is invalid or could not be found.</Alert>
      ) : accepted ? (
        <Alert tone="info">This invitation has already been accepted.</Alert>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Invitation</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="flex flex-col text-sm">
            <div className="flex flex-col gap-1 border-t border-tq-ln py-3 sm:flex-row sm:gap-4">
              <dt className="w-48 shrink-0 text-tq-mut">Email</dt>
              <dd className="text-tq-ink">{invitation.email ?? "—"}</dd>
            </div>
            {invitation.organizationName ? (
              <div className="flex flex-col gap-1 border-t border-tq-ln py-3 sm:flex-row sm:gap-4">
                <dt className="w-48 shrink-0 text-tq-mut">Organisation</dt>
                <dd className="text-tq-ink">{invitation.organizationName}</dd>
              </div>
            ) : null}
            {invitation.role ? (
              <div className="flex flex-col gap-1 border-t border-tq-ln py-3 sm:flex-row sm:gap-4">
                <dt className="w-48 shrink-0 text-tq-mut">Role</dt>
                <dd className="text-tq-ink">{invitation.role.replaceAll("_", " ")}</dd>
              </div>
            ) : null}
            <div className="flex flex-col gap-1 border-t border-tq-ln py-3 sm:flex-row sm:gap-4">
              <dt className="w-48 shrink-0 text-tq-mut">Status</dt>
              <dd>
                <Badge tone={statusTone(invitation.status)}>
                  {String(invitation.status ?? "—").replaceAll("_", " ")}
                </Badge>
              </dd>
            </div>
            <div className="flex flex-col gap-1 border-t border-tq-ln py-3 sm:flex-row sm:gap-4">
              <dt className="w-48 shrink-0 text-tq-mut">Expires</dt>
              <dd className="text-tq-ink">{formatDate(invitation.expiresAt)}</dd>
            </div>
          </dl>

          {!expired && !accepted ? (
            <div className="mt-4 flex items-center gap-2">
              <ButtonLink href="/signup/complete">Continue to AZKAR</ButtonLink>
              <ButtonLink variant="outline" href="/login">
                Sign in
              </ButtonLink>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

export function GuidePage({ article }: { article: GuideArticlePayload }) {
  return (
    <article className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-tq-ink">{article.title}</h1>
        {article.summary ? <p className="mt-1 text-sm text-tq-mut">{article.summary}</p> : null}
        {article.mhmsReference ? (
          <p className="mt-2 text-xs text-tq-mut">MHMS reference: {article.mhmsReference}</p>
        ) : null}
      </div>
      <Card>
        <CardContent>
          <div className="whitespace-pre-line text-sm leading-relaxed text-tq-ink">
            {article.content ?? "This guide has no content yet."}
          </div>
        </CardContent>
      </Card>
      <Link
        href="/help/guides"
        className="text-sm font-medium text-tq-ink underline underline-offset-4"
      >
        Back to all guides
      </Link>
    </article>
  );
}

export function ReadinessSharePage({ report }: { report: SharedReadinessPayload }) {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-tq-ink">{report.title}</h1>
        <p className="mt-1 text-sm text-tq-mut">
          Shared on {formatDate(report.createdAt)}
          {report.companyScheme ? ` — ${report.companyScheme}` : ""}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Overall score</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-semibold tabular-nums text-tq-ink">
            {report.overallScore === null ? "—" : `${Math.round(report.overallScore)}%`}
          </p>
        </CardContent>
      </Card>

      {report.reportContent ? (
        <Card>
          <CardHeader>
            <CardTitle>Report</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="whitespace-pre-line text-sm leading-relaxed text-tq-ink">
              {report.reportContent}
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

export function SupplierPortalPage({ portal }: { portal: SupplierPortalPayload }) {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-tq-ink">Supplier portal</h1>
        <p className="mt-1 text-sm text-tq-mut">
          {portal.organizationName
            ? `Documents requested by ${portal.organizationName}.`
            : "Secure document submission for AZKAR."}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Request</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="flex flex-col text-sm">
            <div className="flex flex-col gap-1 border-t border-tq-ln py-3 sm:flex-row sm:gap-4">
              <dt className="w-48 shrink-0 text-tq-mut">Status</dt>
              <dd>
                <Badge tone={statusTone(portal.status)}>
                  {String(portal.status ?? "—").replaceAll("_", " ")}
                </Badge>
              </dd>
            </div>
            <div className="flex flex-col gap-1 border-t border-tq-ln py-3 sm:flex-row sm:gap-4">
              <dt className="w-48 shrink-0 text-tq-mut">Document type</dt>
              <dd className="text-tq-ink">{portal.requestType ?? "—"}</dd>
            </div>
            <div className="flex flex-col gap-1 border-t border-tq-ln py-3 sm:flex-row sm:gap-4">
              <dt className="w-48 shrink-0 text-tq-mut">Due date</dt>
              <dd className="text-tq-ink">{formatDate(portal.dueDate)}</dd>
            </div>
            <div className="flex flex-col gap-1 border-t border-tq-ln py-3 sm:flex-row sm:gap-4">
              <dt className="w-48 shrink-0 text-tq-mut">Link expires</dt>
              <dd className="text-tq-ink">{formatDate(portal.expiresAt)}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Submissions</CardTitle>
        </CardHeader>
        <CardContent>
          {portal.submissions.length === 0 ? (
            <p className="text-sm text-tq-mut">No document has been submitted yet.</p>
          ) : (
            <ul className="flex flex-col gap-2 text-sm">
              {portal.submissions.map((submission) => (
                <li
                  key={String(submission.id)}
                  className="flex items-center justify-between gap-3 border-t border-tq-ln pt-2 first:border-t-0 first:pt-0"
                >
                  <span className="text-tq-ink">
                    {String(submission.certificateNumber ?? submission.kind ?? "Submission")}
                  </span>
                  <Badge tone={statusTone(submission.status)}>
                    {String(submission.status ?? "—").replaceAll("_", " ")}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function CertificateVerificationPage({
  certificate,
}: {
  certificate: PublicCertificatePayload;
}) {
  const status = String(certificate.status ?? "").toUpperCase();
  const expired = certificate.expiresAt ? new Date(certificate.expiresAt) < new Date() : false;
  const valid = status === "ACTIVE" && !expired;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-tq-ink">
          Certificate verification
        </h1>
        <p className="mt-1 text-sm text-tq-mut">
          Public verification of a halal certificate recorded in AZKAR.
        </p>
      </div>

      <Alert tone={valid ? "success" : "danger"}>
        {valid
          ? "This certificate is active and valid."
          : expired
            ? "This certificate has expired."
            : `This certificate is not active (${status || "unknown status"}).`}
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>Certificate</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="flex flex-col text-sm">
            <div className="flex flex-col gap-1 border-t border-tq-ln py-3 sm:flex-row sm:gap-4">
              <dt className="w-48 shrink-0 text-tq-mut">Number</dt>
              <dd className="font-medium text-tq-ink">{certificate.number ?? "—"}</dd>
            </div>
            <div className="flex flex-col gap-1 border-t border-tq-ln py-3 sm:flex-row sm:gap-4">
              <dt className="w-48 shrink-0 text-tq-mut">Holder</dt>
              <dd className="text-tq-ink">{certificate.holderName ?? "—"}</dd>
            </div>
            <div className="flex flex-col gap-1 border-t border-tq-ln py-3 sm:flex-row sm:gap-4">
              <dt className="w-48 shrink-0 text-tq-mut">Type</dt>
              <dd className="text-tq-ink">
                {certificate.type ? certificate.type.replaceAll("_", " ") : "—"}
              </dd>
            </div>
            <div className="flex flex-col gap-1 border-t border-tq-ln py-3 sm:flex-row sm:gap-4">
              <dt className="w-48 shrink-0 text-tq-mut">Site</dt>
              <dd className="text-tq-ink">{certificate.siteName ?? "—"}</dd>
            </div>
            <div className="flex flex-col gap-1 border-t border-tq-ln py-3 sm:flex-row sm:gap-4">
              <dt className="w-48 shrink-0 text-tq-mut">Issued</dt>
              <dd className="text-tq-ink">{formatDate(certificate.issuedAt)}</dd>
            </div>
            <div className="flex flex-col gap-1 border-t border-tq-ln py-3 sm:flex-row sm:gap-4">
              <dt className="w-48 shrink-0 text-tq-mut">Expires</dt>
              <dd className="text-tq-ink">{formatDate(certificate.expiresAt)}</dd>
            </div>
            {certificate.scope ? (
              <div className="flex flex-col gap-1 border-t border-tq-ln py-3 sm:flex-row sm:gap-4">
                <dt className="w-48 shrink-0 text-tq-mut">Scope</dt>
                <dd className="text-tq-ink">{formatValue("text", certificate.scope)}</dd>
              </div>
            ) : null}
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
