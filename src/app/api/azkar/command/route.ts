import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { isSameOrigin } from "@/lib/api/preparation-origin";
import { can } from "@/lib/domain/rbac";
import { isCadence } from "@/lib/domain/azkar-schedule";
import { commandData, createTask, changeTask, type Task } from "@/lib/data/azkar-command";
export const dynamic = "force-dynamic";
async function context() {
  const r = await resolveApiSession();
  if (!r.ok) return r;
  const { organizationId, role, context } = r.session;
  if (!organizationId || !can(role, "dashboard:view"))
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  return { ok: true as const, org: organizationId, user: context.user.id };
}
export async function GET() {
  const r = await context();
  if (!r.ok) return r.response;
  return NextResponse.json(await commandData(r.org, r.user), {
    headers: { "Cache-Control": "no-store" },
  });
}
export async function POST(req: Request) {
  const r = await context();
  if (!r.ok) return r.response;
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  try {
    const b = await req.json();
    if (
      typeof b.title !== "string" ||
      typeof b.dueDate !== "string" ||
      typeof b.priority !== "string" ||
      !isCadence(b.cadence ?? "none")
    )
      throw Error();
    return NextResponse.json(
      await createTask(
        r.org,
        r.user,
        b.title,
        b.dueDate,
        b.priority as Task["priority"],
        b.cadence ?? "none",
      ),
      { status: 201 },
    );
  } catch {
    return NextResponse.json({ error: "Invalid task or task limit reached" }, { status: 400 });
  }
}
export async function PATCH(req: Request) {
  const r = await context();
  if (!r.ok) return r.response;
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  try {
    const b = await req.json();
    if (typeof b.id !== "string" || typeof b.status !== "string") throw Error();
    const n = await changeTask(r.org, r.user, b.id, b.status as Task["status"]);
    return NextResponse.json({ updated: n }, { status: n === 1 ? 200 : 404 });
  } catch {
    return NextResponse.json({ error: "Invalid task update" }, { status: 400 });
  }
}
