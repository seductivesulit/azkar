import { prisma } from "@/lib/db";

type Row = Record<string, unknown>;

export interface AuditChecklistDetail {
  checklist: Row;
  items: Row[];
  stats: Row | null;
}

export interface AuditReportData {
  audit: Row;
  checklists: Row[];
  ncrs: Row[];
  openNcrCount: number;
  criticalNcrCount: number;
}

/**
 * Loads a checklist with its items and scorecard. The audit id is part of the
 * query so a checklist cannot be opened through a different audit.
 */
export async function loadAuditChecklistDetail(
  checklistId: string,
  auditId: string,
  organizationId: string,
): Promise<AuditChecklistDetail | null> {
  const checklist = await prisma.audit_checklists.findFirst({
    where: { id: checklistId, auditId, organizationId },
  });
  if (!checklist) return null;

  const [items, stats] = await Promise.all([
    prisma.checklist_items.findMany({ where: { checklistId } }),
    prisma.checklist_stats.findFirst({ where: { checklistId } }),
  ]);

  return {
    checklist: checklist as unknown as Row,
    items: items as unknown as Row[],
    stats: (stats as unknown as Row | null) ?? null,
  };
}

export async function loadAuditReport(
  auditId: string,
  organizationId: string,
): Promise<AuditReportData | null> {
  const audit = await prisma.audits.findFirst({ where: { id: auditId, organizationId } });
  if (!audit) return null;

  const [checklists, ncrs] = await Promise.all([
    prisma.audit_checklists.findMany({ where: { auditId, organizationId } }),
    prisma.ncrs.findMany({ where: { auditId, organizationId } }),
  ]);

  const openStatuses = new Set(["OPEN", "IN_PROGRESS"]);

  return {
    audit: audit as unknown as Row,
    checklists: checklists as unknown as Row[],
    ncrs: ncrs as unknown as Row[],
    openNcrCount: ncrs.filter((ncr) => openStatuses.has(String(ncr.status ?? ""))).length,
    criticalNcrCount: ncrs.filter((ncr) => String(ncr.severity ?? "") === "CRITICAL").length,
  };
}
