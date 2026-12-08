import "server-only";
import { prisma } from "@/lib/db";
import { createHash } from "node:crypto";
import { listTasks } from "./azkar-command";
import { teamBoard, maintenance } from "./azkar-team";
import { listReviews } from "./azkar-evidence-review";
import { calendarExport } from "@/lib/domain/azkar-schedule";
type Actor = { org: string; user: string; role: string };
type Notice = {
  id: string;
  title: string;
  description: string;
  category: string;
  due: string;
  priority: string;
  href: string;
  read: boolean;
};
const key = (parts: string[]) => createHash("sha256").update(JSON.stringify(parts)).digest("hex");
export async function notices(a: Actor) {
  const [personal, team, alerts, reviewBoard, readRows] = await Promise.all([
    listTasks(a.org, a.user),
    teamBoard(a),
    maintenance(a),
    listReviews(a),
    prisma.$queryRaw<
      { id: string }[]
    >`SELECT "id" FROM "AzkarNotificationRead" WHERE "org"=${a.org} AND "userId"=${a.user}`,
  ]);
  const read = new Set(readRows.map((x) => x.id)),
    items: Notice[] = [];
  const add = (
    parts: string[],
    title: string,
    description: string,
    category: string,
    due: string,
    priority: string,
    href: string,
  ) => {
    const id = key(parts);
    items.push({ id, title, description, category, due, priority, href, read: read.has(id) });
  };
  for (const t of personal.filter((t) => t.status === "open"))
    add(
      ["personal", t.id, t.dueDate],
      t.title,
      "Personal action · " + (t.cadence ?? "none"),
      "Tasks",
      t.dueDate,
      t.priority,
      "/command-centre",
    );
  for (const t of team.tasks.filter(
    (t) =>
      t.status !== "approved" &&
      (t.ownerId === a.user || t.reviewerId === a.user || team.canAssign),
  ))
    add(
      ["team", t.id, t.status, String(t.revision)],
      t.title,
      t.category + " · " + t.status,
      "Team compliance",
      t.dueDate,
      t.priority,
      "/team-compliance",
    );
  for (const x of alerts)
    add(
      ["maintenance", x.kind, x.id, x.due, x.status],
      x.title,
      x.kind + " · " + x.status,
      "Maintenance",
      x.due,
      /CRITICAL/i.test(x.status) ? "critical" : "normal",
      x.href,
    );
  for (const x of reviewBoard.reviews.filter(
    (r) =>
      !r.progress.complete &&
      ((r.current && r.reviewerId === a.user) || (r.ownerId === a.user && !r.current)),
  ))
    add(
      ["review", x.id, String(x.version), String(x.current)],
      x.applicant || "Application review",
      x.current ? x.progress.pending + " pending requirements" : "Assessment or evidence changed",
      "Evidence review",
      "",
      x.progress.highPriorityOpen ? "high" : "normal",
      "/evidence-review",
    );
  const priorities: Record<string, number> = { critical: 0, high: 1, normal: 2, low: 3 };
  items.sort(
    (x, y) =>
      (priorities[x.priority] ?? 3) - (priorities[y.priority] ?? 3) ||
      (x.due || "9999").localeCompare(y.due || "9999") ||
      x.title.localeCompare(y.title),
  );
  return items.slice(0, 1000);
}
export async function markNotices(a: Actor, ids: string[]) {
  if (ids.length > 1000 || ids.some((id) => !/^[0-9a-f]{64}$/.test(id)))
    throw Error("Invalid notification");
  const available = new Set((await notices(a)).map((n) => n.id));
  if (ids.some((id) => !available.has(id))) throw Error("Notification unavailable");
  const now = new Date().toISOString();
  await prisma.$transaction(async (tx) => {
    for (const id of new Set(ids))
      await tx.$executeRaw`INSERT INTO "AzkarNotificationRead" ("org","userId","id","readAt") VALUES (${a.org},${a.user},${id},${now}) ON CONFLICT("org","userId","id") DO NOTHING`;
    await tx.$executeRaw`DELETE FROM "AzkarNotificationRead" WHERE "org"=${a.org} AND "userId"=${a.user} AND "readAt"<${new Date(Date.now() - 90 * 86400000).toISOString()}`;
  });
}
export async function notificationCalendar(a: Actor) {
  return calendarExport(
    (await notices(a)).map((n) => ({
      id: n.id,
      title: n.title,
      due: n.due,
      description: n.description,
    })),
    new Date()
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}Z$/, "Z"),
  );
}
