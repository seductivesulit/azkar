import { NextResponse } from "next/server";
import { clearSessionCookie, resolveSession } from "@/lib/auth/session";
import { revokeRefreshSession } from "@/lib/auth/session-store";
import { isSameOrigin } from "@/lib/api/preparation-origin";
export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const r = await resolveSession();
  if (r.status === "authenticated") await revokeRefreshSession(r.session.envelope.refresh_token);
  await clearSessionCookie();
  return NextResponse.json({ success: true });
}
