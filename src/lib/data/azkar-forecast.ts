import "server-only";
import { prisma } from "@/lib/db";
import {
  fitRiskModel,
  predict,
  deadline,
  type Observation,
  type TaskFeatures,
} from "@/lib/domain/azkar-forecast";
type Row = {
  id: string;
  title: string;
  createdAt: string;
  dueDate: string;
  priority: string;
  category: string;
  dependencyId: string;
  status: string;
  firstApproval: string | null;
};
export async function forecast(org: string, confirmed: boolean) {
  const organization = await prisma.organizations.findUnique({
    where: { id: org },
    select: { isDemo: true },
  });
  if (!organization || organization.isDemo)
    return {
      status: "demo-excluded",
      reason: "Demo data is excluded from model training.",
      observed: 0,
      model: null,
      tasks: [],
    };
  let rows: Row[];
  try {
    rows = await prisma.$queryRaw<
      Row[]
    >`SELECT t."id",t."title",t."createdAt",t."dueDate",t."priority",t."category",t."dependencyId",t."status",MIN(e."createdAt") AS "firstApproval" FROM "AzkarTeamTask" t LEFT JOIN "AzkarTeamEvent" e ON e."taskId"=t."id" AND e."org"=t."org" AND e."action"='approve' WHERE t."org"=${org} GROUP BY t."id" ORDER BY t."createdAt" DESC LIMIT 1000`;
  } catch {
    return {
      status: "no-data",
      reason: "No team task history available.",
      observed: 0,
      model: null,
      tasks: [],
    };
  }
  const now = new Date().toISOString(),
    feature = (r: Row): TaskFeatures => ({
      assignedAt: r.createdAt,
      dueDate: r.dueDate,
      priority: r.priority,
      category: r.category,
      dependency: !!r.dependencyId,
    }),
    observed: Observation[] = rows.map((r) => ({
      ...feature(r),
      id: r.id,
      late: r.firstApproval && Date.parse(r.firstApproval) <= deadline(r.dueDate) ? 0 : 1,
    }));
  const result = confirmed
    ? fitRiskModel(observed, now)
    : {
        status: "confirmation-required",
        reason:
          "Confirm that the selected organization history represents genuine observed internal task outcomes, not mock or fabricated training records.",
        observed: observed.filter((o) => deadline(o.dueDate) < Date.now()).length,
        model: null,
      };
  const tasks = rows
    .filter((r) => r.status !== "approved")
    .map((r) => ({
      id: r.id,
      title: r.title,
      dueDate: r.dueDate,
      priority: r.priority,
      status: r.status,
      overdue: deadline(r.dueDate) < Date.now(),
      probability:
        result.model && deadline(r.dueDate) > Date.now() ? predict(result.model, feature(r)) : null,
      action: r.dependencyId
        ? "Confirm prerequisite and reviewer availability."
        : r.status === "submitted"
          ? "Reserve reviewer time and verify evidence."
          : "Confirm owner, evidence and time to deadline.",
    }));
  return { ...result, tasks };
}
