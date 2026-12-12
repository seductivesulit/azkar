import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { isSameOrigin } from "@/lib/api/preparation-origin";
import { can } from "@/lib/domain/rbac";
import { prisma } from "@/lib/db";
import { lessons, lessonView, evaluatePractice } from "@/lib/domain/academy-v2-practice";
export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "no-store" };
async function context() {
  const r = await resolveApiSession();
  if (!r.ok) return r;
  const { organizationId, role, context } = r.session;
  if (!organizationId || !can(role, "training_plans:manage"))
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: "Reviewer preview access required" },
        { status: 403, headers },
      ),
    };
  return { ok: true as const, org: organizationId, user: context.user.id };
}
export async function GET() {
  const r = await context();
  if (!r.ok) return r.response;
  try {
    const attempts = await prisma.$queryRaw<
      { lessonId: string; version: string; result: string; completedAt: string }[]
    >`SELECT "lessonId","version","result","completedAt" FROM "AzkarPracticePreview" WHERE "org"=${r.org} AND "userId"=${r.user} ORDER BY "completedAt" DESC LIMIT 50`;
    return NextResponse.json(
      {
        lessons: lessons.map((l) => lessonView(l.id)),
        attempts: attempts.map((a) => ({
          lessonId: a.lessonId,
          version: a.version,
          completedAt: a.completedAt,
          result: JSON.parse(a.result),
        })),
      },
      { headers },
    );
  } catch {
    return NextResponse.json({ error: "Practice preview unavailable" }, { status: 503, headers });
  }
}
export async function POST(req: Request) {
  const r = await context();
  if (!r.ok) return r.response;
  if (!isSameOrigin(req))
    return NextResponse.json({ error: "Invalid origin" }, { status: 403, headers });
  try {
    const raw = await req.text();
    if (raw.length > 4096) throw Error();
    const b = JSON.parse(raw);
    if (
      typeof b.lessonId !== "string" ||
      typeof b.version !== "string" ||
      typeof b.attemptId !== "string" ||
      !/^[a-f0-9-]{36}$/.test(b.attemptId)
    )
      throw Error();
    const result = evaluatePractice(b.lessonId, b.version, b.choices);
    if (!result.complete) return NextResponse.json(result, { headers });
    const path = JSON.stringify(b.choices);
    const existing = await prisma.$queryRaw<
      { lessonId: string; version: string; path: string; result: string }[]
    >`SELECT "lessonId","version","path","result" FROM "AzkarPracticePreview" WHERE "org"=${r.org} AND "userId"=${r.user} AND "attemptId"=${b.attemptId}`;
    if (existing.length) {
      if (
        existing[0].lessonId !== b.lessonId ||
        existing[0].version !== b.version ||
        existing[0].path !== path
      )
        return NextResponse.json({ error: "Attempt ID already used" }, { status: 409, headers });
      return NextResponse.json(JSON.parse(existing[0].result), { headers });
    }
    const saved =
      await prisma.$executeRaw`INSERT INTO "AzkarPracticePreview" SELECT ${r.org},${r.user},${b.attemptId},${b.lessonId},${b.version},${path},${JSON.stringify(result)},${new Date().toISOString()} WHERE (SELECT COUNT(*) FROM "AzkarPracticePreview" WHERE "org"=${r.org} AND "userId"=${r.user})<500 ON CONFLICT("org","userId","attemptId") DO NOTHING`;
    if (saved !== 1)
      return NextResponse.json(
        { error: "Attempt limit reached or duplicate request; reload history" },
        { status: 409, headers },
      );
    return NextResponse.json(result, { headers });
  } catch {
    return NextResponse.json(
      { error: "Invalid or unavailable practice attempt" },
      { status: 400, headers },
    );
  }
}
