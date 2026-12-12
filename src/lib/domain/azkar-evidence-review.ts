import { activeCatalogue, blankCheck, type Workspace } from "./preparation";
export type ReviewDecision = {
  status: "accepted" | "excluded" | "changes-required";
  note: string;
  decidedAt: string;
};
export type ReviewFile = {
  id: string;
  requirementId: string;
  name: string;
  mime: string;
  size: number;
  sha256: string;
  createdAt: string;
};
export function reviewRows(w: Workspace, files: ReviewFile[]) {
  return activeCatalogue(w).map((r) => ({
    id: r.id,
    title: r.title,
    reference: r.document + " " + r.clause,
    kind: r.kind ?? "unclassified",
    priority:
      /MATERIAL|SUPPLIER|SERTU|TRACE|RECALL|HCP|SLAUGHTER|HALAL_POLICY|AZ_(materials|process|records|governance)/i.test(
        r.key,
      )
        ? "high"
        : "normal",
    check: w.checks[r.id] ?? blankCheck,
    files: files.filter((f) => f.requirementId === r.id),
  }));
}
export function decisionAllowed(
  row: ReturnType<typeof reviewRows>[number],
  status: ReviewDecision["status"],
) {
  if (status === "changes-required") return true;
  if (status === "accepted")
    return (
      row.check.status === "verified" &&
      Boolean(row.check.evidence.trim() && row.check.source.trim()) &&
      row.files.length > 0
    );
  return (
    status === "excluded" &&
    row.check.status === "not-applicable" &&
    Boolean(row.check.source.trim() && row.check.action.trim())
  );
}
export function reviewProgress(
  rows: ReturnType<typeof reviewRows>,
  decisions: Record<string, ReviewDecision>,
  profileComplete: boolean,
  current: boolean,
) {
  const accepted = rows.filter(
      (r) => decisions[r.id]?.status === "accepted" && decisionAllowed(r, "accepted"),
    ).length,
    excluded = rows.filter(
      (r) => decisions[r.id]?.status === "excluded" && decisionAllowed(r, "excluded"),
    ).length,
    changes = rows.filter((r) => decisions[r.id]?.status === "changes-required").length;
  const pending = rows.length - accepted - excluded - changes;
  const highPriorityOpen = rows.filter(
    (r) =>
      r.priority === "high" &&
      !(
        decisions[r.id] &&
        decisions[r.id].status !== "changes-required" &&
        decisionAllowed(r, decisions[r.id].status)
      ),
  ).length;
  return {
    accepted,
    excluded,
    changes,
    pending,
    highPriorityOpen,
    total: rows.length,
    score: rows.length - excluded ? Math.round((100 * accepted) / (rows.length - excluded)) : 0,
    complete:
      current &&
      profileComplete &&
      rows.length > excluded &&
      pending === 0 &&
      changes === 0 &&
      highPriorityOpen === 0,
  };
}
