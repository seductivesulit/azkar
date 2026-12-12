import { isSameOrigin } from "@/lib/api/preparation-origin";
import { caseScope } from "@/lib/data/preparation-cases";
import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { can } from "@/lib/domain/rbac";
import { isMode, validateWorkspace } from "@/lib/domain/preparation";
import { loadPreparation, savePreparation, loadHistory } from "@/lib/data/preparation";
export const dynamic = "force-dynamic";
async function context(req: Request) {
  const r = await resolveApiSession();
  if (!r.ok) return r;
  if (!r.session.organizationId || !can(r.session.role, "dashboard:view"))
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  const mode = new URL(req.url).searchParams.get("mode");
  if (!isMode(mode))
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Invalid mode" }, { status: 400 }),
    };
  const scope = await caseScope(
    r.session.organizationId,
    r.session.context.user.id,
    mode,
    new URL(req.url).searchParams.get("case"),
  );
  if (!scope)
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Case not found" }, { status: 404 }),
    };
  return { ok: true as const, session: r.session, mode: scope };
}
export async function GET(req: Request) {
  const r = await context(req);
  if (!r.ok) return r.response;
  if (new URL(req.url).searchParams.get("history") === "1")
    return NextResponse.json(
      await loadHistory(r.session.organizationId, r.session.context.user.id, r.mode),
      { headers: { "Cache-Control": "no-store" } },
    );
  return NextResponse.json(
    await loadPreparation(r.session.organizationId, r.session.context.user.id, r.mode),
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function PUT(req: Request) {
  const r = await context(req);
  if (!r.ok) return r.response;
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  try {
    const body = await req.text();
    if (body.length > 2500000)
      return NextResponse.json({ error: "Workspace too large" }, { status: 413 });
    const w = validateWorkspace(JSON.parse(body));
    return NextResponse.json(
      await savePreparation(r.session.organizationId, r.session.context.user.id, r.mode, w),
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return NextResponse.json(
      {
        error:
          e instanceof Error && e.message.startsWith("Workspace changed")
            ? e.message
            : "Invalid workspace or save failed",
      },
      { status: 409 },
    );
  }
}
