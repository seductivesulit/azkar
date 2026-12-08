import { isSameOrigin } from "@/lib/api/preparation-origin";
import { caseScope } from "@/lib/data/preparation-cases";
import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { can } from "@/lib/domain/rbac";
import { isMode } from "@/lib/domain/preparation";
import { listEvidence, addEvidence, removeEvidence } from "@/lib/data/preparation-evidence";
export const runtime = "nodejs";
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
  return {
    ok: true as const,
    org: r.session.organizationId,
    user: r.session.context.user.id,
    mode: scope,
  };
}
export async function GET(req: Request) {
  const r = await context(req);
  if (!r.ok) return r.response;
  return NextResponse.json(await listEvidence(r.org, r.user, r.mode), {
    headers: { "Cache-Control": "no-store" },
  });
}
export async function POST(req: Request) {
  const r = await context(req);
  if (!r.ok) return r.response;
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  if (Number(req.headers.get("content-length") || 0) > 11 * 1024 * 1024)
    return NextResponse.json({ error: "File too large" }, { status: 413 });
  try {
    const form = await req.formData();
    const file = form.get("file"),
      id = form.get("requirementId");
    if (!(file instanceof File) || typeof id !== "string" || file.size > 10 * 1024 * 1024)
      return NextResponse.json({ error: "Invalid file" }, { status: 400 });
    return NextResponse.json(
      await addEvidence(
        r.org,
        r.user,
        r.mode,
        id,
        file.name,
        Buffer.from(await file.arrayBuffer()),
      ),
      { status: 201 },
    );
  } catch (e) {
    return NextResponse.json(
      {
        error:
          e instanceof Error && /^(Only|Invalid evidence|Evidence limit)/.test(e.message)
            ? e.message
            : "Evidence upload failed",
      },
      { status: 400 },
    );
  }
}
export async function DELETE(req: Request) {
  const r = await context(req);
  if (!r.ok) return r.response;
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing evidence ID" }, { status: 400 });
  return NextResponse.json({ removed: await removeEvidence(r.org, r.user, r.mode, id) });
}
