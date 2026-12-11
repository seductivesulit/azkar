import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { isSameOrigin } from "@/lib/api/preparation-origin";
import { can } from "@/lib/domain/rbac";
import { linkStatus, redeemLinkCode, unlinkUser } from "@/lib/data/telegram-link";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export async function GET() {
  const r = await resolveApiSession();
  if (!r.ok) return r.response;
  const { organizationId, context, role } = r.session;
  if (!organizationId || !can(role, "dashboard:view"))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return NextResponse.json(
    { linked: await linkStatus(context.user.id, organizationId) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function POST(req: Request) {
  const r = await resolveApiSession();
  if (!r.ok) return r.response;
  const { organizationId, context, role } = r.session;
  if (!organizationId || !can(role, "dashboard:view") || !isSameOrigin(req))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const raw = await req.text();
    if (raw.length > 512) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    const b = JSON.parse(raw);
    if (b.action === "unlink") await unlinkUser(context.user.id);
    else if (b.action === "link" && b.confirm === true && typeof b.code === "string")
      await redeemLinkCode(context.user.id, organizationId, b.code.trim().toLowerCase());
    else
      return NextResponse.json(
        { error: "Invalid request or missing confirmation" },
        { status: 400 },
      );
    return NextResponse.json(
      { linked: b.action === "link" },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      {
        error:
          "Pairing failed. Use a new code from your own bot conversation, or unlink the existing account first.",
      },
      { status: 400 },
    );
  }
}
