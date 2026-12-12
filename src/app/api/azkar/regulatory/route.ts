import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { isSameOrigin } from "@/lib/api/preparation-origin";
import { can } from "@/lib/domain/rbac";
import { regulatoryData, reviewSource } from "@/lib/data/azkar-regulatory";
export const dynamic = "force-dynamic";
export async function GET() {
  const r = await resolveApiSession();
  if (!r.ok) return r.response;
  const s = r.session;
  if (!s.organizationId || !can(s.role, "dashboard:view"))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return NextResponse.json(
    { ...(await regulatoryData(s.organizationId)), canReview: can(s.role, "has:approve") },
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
    if (raw.length > 20000)
      return NextResponse.json({ error: "Request too large" }, { status: 413 });
    return NextResponse.json(
      await reviewSource(s.organizationId, s.context.user.id, JSON.parse(raw)),
      { status: 201 },
    );
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Invalid review" },
      { status: 400 },
    );
  }
}
