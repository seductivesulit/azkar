import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { isSameOrigin } from "@/lib/api/preparation-origin";
import { can } from "@/lib/domain/rbac";
import { retrieveDetailed, sources } from "@/lib/data/azkar-knowledge";
import { sourceReviewMap } from "@/lib/data/azkar-regulatory";
import { permitAuthAttempt } from "@/lib/auth/throttle";
export const dynamic = "force-dynamic";
const allowedBasic = new Set(["official-copy", "training", "training-reference"]);
const categories = new Set([
  "all",
  "official-copy",
  "training",
  "training-reference",
  "ocr-review",
  "standard-review",
  "review-required",
  "preview",
]);
export async function POST(req: Request) {
  const r = await resolveApiSession();
  if (!r.ok) return r.response;
  const s = r.session;
  if (!s.organizationId || !can(s.role, "dashboard:view") || !isSameOrigin(req))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const raw = await req.text();
    if (raw.length > 6000) return NextResponse.json({ error: "Query too long" }, { status: 413 });
    const b = JSON.parse(raw),
      q = typeof b.query === "string" ? b.query.trim() : "",
      kind = b.kind ?? "all";
    if (
      q.length < 3 ||
      q.length > 1200 ||
      !categories.has(kind) ||
      (b.sourceId !== undefined &&
        (typeof b.sourceId !== "string" || !/^[a-z0-9-]{1,80}$/.test(b.sourceId)))
    )
      return NextResponse.json({ error: "Invalid search" }, { status: 400 });
    if (
      !(await permitAuthAttempt(
        "knowledge-search",
        s.organizationId + ":" + s.context.user.id,
        120,
        60000,
      ))
    )
      return NextResponse.json({ error: "Search rate limit reached" }, { status: 429 });
    const reviewer = can(s.role, "has:approve"),
      reviews = await sourceReviewMap(s.organizationId),
      items = await sources(),
      allowed = items.filter(
        (x) =>
          !["superseded", "withdrawn"].includes(x.reviewStatus) &&
          (reviewer || allowedBasic.has(x.kind)) &&
          !["superseded", "needs-revision"].includes(
            reviews[x.id]?.sha256 === x.sha256 ? reviews[x.id].status : "",
          ),
      );
    const ids = new Set(allowed.map((x) => x.id));
    const result = await retrieveDetailed(
      q,
      10,
      reviews,
      (p) =>
        ids.has(p.source) &&
        (kind === "all" || p.kind === kind) &&
        (!b.sourceId || p.source === b.sourceId),
    );
    return NextResponse.json(
      {
        mode: result.mode,
        results: result.passages.map((p) => ({ ...p, text: p.text.slice(0, 1600) })),
        sources: allowed.length,
        categories: Object.entries(
          allowed.reduce<Record<string, number>>(
            (m, x) => ((m[x.kind] = (m[x.kind] ?? 0) + 1), m),
            {},
          ),
        ).map(([kind, count]) => ({ kind, count })),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { error: "Local search unavailable; retry or inspect the source register" },
      { status: 503 },
    );
  }
}
