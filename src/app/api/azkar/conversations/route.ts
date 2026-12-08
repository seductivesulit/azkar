import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { can } from "@/lib/domain/rbac";
import { isSameOrigin } from "@/lib/api/preparation-origin";
import { conversations, conversation, deleteConversation } from "@/lib/data/azkar-conversations";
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
  return { ok: true as const, org: s.organizationId, user: s.context.user.id };
}
export async function GET(req: Request) {
  const r = await ctx();
  if (!r.ok) return r.response;
  const id = new URL(req.url).searchParams.get("id");
  const data = id ? await conversation(r.org, r.user, id) : await conversations(r.org, r.user);
  return NextResponse.json(data ?? { error: "Conversation not found" }, {
    status: data ? 200 : 404,
    headers: { "Cache-Control": "no-store" },
  });
}
export async function DELETE(req: Request) {
  const r = await ctx();
  if (!r.ok) return r.response;
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing ID" }, { status: 400 });
  const removed = await deleteConversation(r.org, r.user, id);
  return NextResponse.json({ removed }, { status: removed ? 200 : 404 });
}
