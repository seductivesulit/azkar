import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { isSameOrigin } from "@/lib/api/preparation-origin";
import { can } from "@/lib/domain/rbac";
import { isMode } from "@/lib/domain/preparation";
import { listCases, createCase } from "@/lib/data/preparation-cases";
export const dynamic = "force-dynamic";
async function context(req: Request) {
  const r = await resolveApiSession();
  if (!r.ok) return r;
  const mode = new URL(req.url).searchParams.get("mode");
  if (!isMode(mode))
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Invalid mode" }, { status: 400 }),
    };
  if (!r.session.organizationId || !can(r.session.role, "dashboard:view"))
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  return {
    ok: true as const,
    org: r.session.organizationId,
    user: r.session.context.user.id,
    mode,
  };
}
export async function GET(req: Request) {
  const r = await context(req);
  if (!r.ok) return r.response;
  return NextResponse.json(await listCases(r.org, r.user, r.mode), {
    headers: { "Cache-Control": "no-store" },
  });
}
export async function POST(req: Request) {
  const r = await context(req);
  if (!r.ok) return r.response;
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  try {
    const body = await req.json();
    if (typeof body.title !== "string") throw Error();
    return NextResponse.json(await createCase(r.org, r.user, r.mode, body.title), { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid case title or case limit reached" },
      { status: 400 },
    );
  }
}
