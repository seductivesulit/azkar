import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { can } from "@/lib/domain/rbac";
import { isSameOrigin } from "@/lib/api/preparation-origin";
import { forecast } from "@/lib/data/azkar-forecast";
export const dynamic = "force-dynamic";
export async function POST(req: Request) {
  const r = await resolveApiSession();
  if (!r.ok) return r.response;
  const s = r.session;
  if (!s.organizationId || !can(s.role, "members:update") || !isSameOrigin(req))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const raw = await req.text();
  if (raw.length > 1024) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  try {
    const b = JSON.parse(raw);
    return NextResponse.json(await forecast(s.organizationId, b.confirmObserved === true), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json({ error: "Forecast unavailable" }, { status: 503 });
  }
}
