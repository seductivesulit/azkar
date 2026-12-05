import {
  Badge,
  ButtonLink,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  PageHeader,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/primitives";
import { formatValue, statusTone } from "@/components/registry/format";
import type { AuditChecklistDetail, AuditReportData } from "@/lib/data/audit-workspace";

type Row = Record<string, unknown>;

export function AuditChecklistDetailPage({
  data,
  backPath,
}: {
  data: AuditChecklistDetail;
  backPath: string;
}) {
  const { checklist, items, stats } = data;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Checklist detail"
        description={String(checklist.categoryName ?? "Audit checklist")}
        actions={
          <ButtonLink size="sm" variant="outline" href={backPath}>
            Back
          </ButtonLink>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Checklist</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="flex flex-col text-sm">
            <div className="flex flex-col gap-1 border-t border-tq-ln py-3 sm:flex-row sm:gap-4">
              <dt className="w-48 shrink-0 text-tq-mut">MHMS clause</dt>
              <dd className="text-tq-ink">{formatValue("text", checklist.mhmsClause)}</dd>
            </div>
            <div className="flex flex-col gap-1 border-t border-tq-ln py-3 sm:flex-row sm:gap-4">
              <dt className="w-48 shrink-0 text-tq-mut">Requirement</dt>
              <dd className="text-tq-ink">{formatValue("text", checklist.mhmsRequirement)}</dd>
            </div>
            <div className="flex flex-col gap-1 border-t border-tq-ln py-3 sm:flex-row sm:gap-4">
              <dt className="w-48 shrink-0 text-tq-mut">Severity</dt>
              <dd>
                <Badge tone={statusTone(checklist.severity)}>
                  {String(checklist.severity ?? "—").replaceAll("_", " ")}
                </Badge>
              </dd>
            </div>
            {stats ? (
              <div className="flex flex-col gap-1 border-t border-tq-ln py-3 sm:flex-row sm:gap-4">
                <dt className="w-48 shrink-0 text-tq-mut">Score</dt>
                <dd className="text-tq-ink">
                  {formatValue("text", stats.score)} ({String(stats.compliantItems ?? 0)}/
                  {String(stats.totalItems ?? 0)} compliant)
                </dd>
              </div>
            ) : null}
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Checklist items</CardTitle>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <EmptyState title="No checklist items yet" />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Question</TableHead>
                  <TableHead>Requirement</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Severity</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item: Row) => (
                  <TableRow key={String(item.id)}>
                    <TableCell>{formatValue("text", item.question)}</TableCell>
                    <TableCell>{formatValue("text", item.requirement)}</TableCell>
                    <TableCell>
                      <Badge tone={statusTone(item.status)}>
                        {String(item.status ?? "—").replaceAll("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge tone={statusTone(item.severity)}>
                        {String(item.severity ?? "—").replaceAll("_", " ")}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function AuditReportPage({
  data,
  backPath,
}: {
  data: AuditReportData;
  backPath: string;
}) {
  const { audit, checklists, ncrs, openNcrCount, criticalNcrCount } = data;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Audit report"
        description={String(audit.title ?? audit.auditNumber ?? "Audit")}
        actions={
          <ButtonLink size="sm" variant="outline" href={backPath}>
            Back
          </ButtonLink>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Overall score</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold tabular-nums text-tq-ink">
              {audit.overallScore === null || audit.overallScore === undefined
                ? "—"
                : `${Math.round(Number(audit.overallScore))}%`}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Open NCRs</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold tabular-nums text-tq-ink">{openNcrCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Critical NCRs</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold tabular-nums text-tq-ink">{criticalNcrCount}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Findings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3 text-sm text-tq-ink">
            <p>
              <span className="text-tq-mut">Scope: </span>
              {formatValue("text", audit.scope)}
            </p>
            <p className="whitespace-pre-line">
              <span className="text-tq-mut">Findings: </span>
              {formatValue("text", audit.findings)}
            </p>
            <p className="whitespace-pre-line">
              <span className="text-tq-mut">Recommendations: </span>
              {formatValue("text", audit.recommendations)}
            </p>
            <p>
              <span className="text-tq-mut">Result: </span>
              {formatValue("text", audit.auditResult)}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Checklists</CardTitle>
        </CardHeader>
        <CardContent>
          {checklists.length === 0 ? (
            <EmptyState title="No checklists attached to this audit" />
          ) : (
            <ul className="flex flex-col gap-2 text-sm">
              {checklists.map((checklist: Row) => (
                <li
                  key={String(checklist.id)}
                  className="flex items-center justify-between gap-3 border-t border-tq-ln pt-2 first:border-t-0 first:pt-0"
                >
                  <span className="text-tq-ink">{formatValue("text", checklist.categoryName)}</span>
                  <Badge tone={statusTone(checklist.severity)}>
                    {String(checklist.severity ?? "—").replaceAll("_", " ")}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Non-conformance records</CardTitle>
        </CardHeader>
        <CardContent>
          {ncrs.length === 0 ? (
            <EmptyState title="No NCR raised during this audit" />
          ) : (
            <ul className="flex flex-col gap-2 text-sm">
              {ncrs.map((ncr: Row) => (
                <li
                  key={String(ncr.id)}
                  className="flex items-center justify-between gap-3 border-t border-tq-ln pt-2 first:border-t-0 first:pt-0"
                >
                  <span className="text-tq-ink">
                    {String(ncr.ncrNumber ?? "—")} · {formatValue("text", ncr.title)}
                  </span>
                  <Badge tone={statusTone(ncr.status)}>
                    {String(ncr.status ?? "—").replaceAll("_", " ")}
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
