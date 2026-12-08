import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { isSameOrigin } from "@/lib/api/preparation-origin";
import { can } from "@/lib/domain/rbac";
import {
  courseList,
  loadCourse,
  learningProgress,
  setUnitProgress,
} from "@/lib/data/azkar-learning";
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
export async function GET(req: Request) {
  const r = await context();
  if (!r.ok) return r.response;
  try {
    const id = new URL(req.url).searchParams.get("course");
    if (!id)
      return NextResponse.json(await courseList(r.org, r.user), {
        headers: { "Cache-Control": "no-store" },
      });
    const c = await loadCourse(id);
    if (!c) return NextResponse.json({ error: "Course not found" }, { status: 404 });
    const progress = await learningProgress(r.org, r.user);
    return NextResponse.json(
      {
        title: c.source.title,
        reviewStatus: c.source.reviewStatus,
        category: c.source.trainingCategory,
        mode: c.source.trainingMode,
        note: c.source.note,
        origin: c.source.origin,
        sourcePages: c.source.sourcePages,
        units: c.units.map((u) => ({
          ...u,
          completed: progress.some((p) => p.courseId === id && p.unitId === u.id),
        })),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json({ error: "Learning resources unavailable" }, { status: 503 });
  }
}
export async function POST(req: Request) {
  const r = await context();
  if (!r.ok) return r.response;
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  try {
    const b = await req.json();
    if (
      typeof b.courseId !== "string" ||
      typeof b.unitId !== "string" ||
      typeof b.completed !== "boolean"
    )
      throw Error();
    await setUnitProgress(r.org, r.user, b.courseId, b.unitId, b.completed);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid learning progress" }, { status: 400 });
  }
}
