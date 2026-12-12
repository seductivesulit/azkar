import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { isSameOrigin } from "@/lib/api/preparation-origin";
import { can } from "@/lib/domain/rbac";
import { caseScope } from "@/lib/data/preparation-cases";
import {
  listReviews,
  createReview,
  openReview,
  reviewFile,
  decideReview,
  reviewSummary,
} from "@/lib/data/azkar-evidence-review";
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
  const q = new URL(req.url).searchParams,
    id = q.get("id"),
    file = q.get("file");
  if (id && file) {
    const f = await reviewFile(r.actor, id, file);
    if (!f) return NextResponse.json({ error: "Evidence unavailable" }, { status: 404 });
    return new Response(new Uint8Array(f.content), {
      headers: {
        "Content-Type": f.mime,
        "Content-Disposition":
          'attachment; filename="' + f.name.replace(/[^a-zA-Z0-9_.-]/g, "_") + '"',
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }
  if (q.has("case")) {
    const scope = await caseScope(r.actor.org, r.actor.user, "application", q.get("case"));
    if (!scope) return NextResponse.json({ error: "Application not found" }, { status: 404 });
    return NextResponse.json(
      { review: await reviewSummary(r.actor.org, r.actor.user, scope) },
      { headers: { "Cache-Control": "no-store" } },
    );
  }
  const data = id ? await openReview(r.actor, id) : await listReviews(r.actor);
  return NextResponse.json(data ?? { error: "Review not found" }, {
    status: data ? 200 : 404,
    headers: { "Cache-Control": "no-store" },
  });
}
export async function POST(req: Request) {
  const r = await ctx();
  if (!r.ok) return r.response;
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  try {
    const raw = await req.text();
    if (raw.length > 12000)
      return NextResponse.json({ error: "Request too large" }, { status: 413 });
    const b = JSON.parse(raw),
      id = new URL(req.url).searchParams.get("id");
    const data = id ? await decideReview(r.actor, id, b) : await createReview(r.actor, b);
    return NextResponse.json(data ?? { error: "Review not found" }, {
      status: data ? (id ? 200 : 201) : 404,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Invalid request";
    return NextResponse.json(
      {
        error:
          msg === "FORBIDDEN"
            ? "Not authorized for this review"
            : msg === "CONFLICT"
              ? "Review or assessment changed; reload before deciding"
              : msg,
      },
      { status: msg === "FORBIDDEN" ? 403 : msg === "CONFLICT" ? 409 : 400 },
    );
  }
}
