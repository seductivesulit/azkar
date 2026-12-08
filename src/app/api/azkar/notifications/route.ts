import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { can } from "@/lib/domain/rbac";
import { isSameOrigin } from "@/lib/api/preparation-origin";
import { notices, markNotices, notificationCalendar } from "@/lib/data/azkar-notifications";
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
export async function GET(req: Request) {
  const r = await ctx();
  if (!r.ok) return r.response;
  if (new URL(req.url).searchParams.get("format") === "ics")
    return new Response(await notificationCalendar(r.actor), {
      headers: {
        "Content-Type": "text/calendar;charset=utf-8",
        "Content-Disposition": 'attachment; filename="AZKAR-calendar.ics"',
        "Cache-Control": "no-store",
      },
    });
  return NextResponse.json(await notices(r.actor), { headers: { "Cache-Control": "no-store" } });
}
export async function POST(req: Request) {
  const r = await ctx();
  if (!r.ok) return r.response;
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  try {
    const raw = await req.text();
    if (raw.length > 70000)
      return NextResponse.json({ error: "Request too large" }, { status: 413 });
    const b = JSON.parse(raw);
    if (!Array.isArray(b.ids) || b.ids.some((x: unknown) => typeof x !== "string")) throw Error();
    await markNotices(r.actor, b.ids);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid notification selection" }, { status: 400 });
  }
}
