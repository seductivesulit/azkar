import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { can } from "@/lib/domain/rbac";
import { isSameOrigin } from "@/lib/api/preparation-origin";
import { curriculumDesk, curriculumAction } from "@/lib/data/azkar-curriculum";
export const dynamic = "force-dynamic";
async function ctx() {
  const r = await resolveApiSession();
  if (!r.ok) return r;
  const s = r.session;
  if (!s.organizationId || !can(s.role, "dashboard:view"))
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  return {
    ok: true as const,
    actor: { org: s.organizationId, user: s.context.user.id, role: s.role },
  };
}
export async function GET() {
  const r = await ctx();
  if (!r.ok) return r.response;
  return NextResponse.json(await curriculumDesk(r.actor), {
    headers: { "Cache-Control": "no-store" },
  });
}
export async function POST(req: Request) {
  const r = await ctx();
  if (!r.ok) return r.response;
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const raw = await req.text();
    if (raw.length > 12000) return NextResponse.json({ error: "Too large" }, { status: 413 });
    return NextResponse.json(await curriculumAction(r.actor, JSON.parse(raw)));
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Invalid request";
    return NextResponse.json({ error: msg }, { status: msg === "FORBIDDEN" ? 403 : 400 });
  }
}
