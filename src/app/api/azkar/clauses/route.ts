import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { can } from "@/lib/domain/rbac";
import { isSameOrigin } from "@/lib/api/preparation-origin";
import { clauseRegister, recordClauseReview } from "@/lib/data/azkar-clause-register";
export const dynamic = "force-dynamic";
export async function GET() {
  const r = await resolveApiSession();
  if (!r.ok) return r.response;
  const s = r.session;
  if (!s.organizationId || !can(s.role, "dashboard:view"))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return NextResponse.json(
    { ...(await clauseRegister(s.organizationId)), canReview: can(s.role, "has:approve") },
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function POST(req: Request) {
  const r = await resolveApiSession();
  if (!r.ok) return r.response;
  const s = r.session;
  if (!s.organizationId || !can(s.role, "has:approve") || !isSameOrigin(req))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const raw = await req.text();
    if (raw.length > 12000) return NextResponse.json({ error: "Too large" }, { status: 413 });
    return NextResponse.json(
      await recordClauseReview(s.organizationId, s.context.user.id, JSON.parse(raw)),
      { status: 201 },
    );
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Invalid review" },
      { status: 400 },
    );
  }
}
