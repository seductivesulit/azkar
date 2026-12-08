import { sourceParts, sourcePartForLine } from "@/lib/domain/azkar-source-parts";
import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { can } from "@/lib/domain/rbac";
import { sources, readVerifiedSource } from "@/lib/data/azkar-knowledge";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const r = await resolveApiSession();
  if (!r.ok) return r.response;
  const s = r.session;
  if (!s.organizationId || !can(s.role, "dashboard:view"))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const q = new URL(req.url).searchParams,
    id = q.get("id"),
    requestedPart = Number(q.get("part") ?? 0),
    line = q.has("line") ? Number(q.get("line")) : null;
  if (
    !Number.isInteger(requestedPart) ||
    requestedPart < 0 ||
    requestedPart > 20000 ||
    (line !== null && (!Number.isInteger(line) || line < 1 || line > 10000000))
  )
    return NextResponse.json({ error: "Invalid part" }, { status: 400 });
  const item = (await sources()).find((x) => x.id === id);
  if (!item) return NextResponse.json({ error: "Source not found" }, { status: 404 });
  if (
    !["training", "training-reference", "official-copy"].includes(item.kind) &&
    !can(s.role, "has:approve")
  )
    return NextResponse.json({ error: "Source review permission required" }, { status: 403 });
  try {
    const body = await readVerifiedSource(item.id),
      sections = sourceParts(body),
      part = line === null ? requestedPart : sourcePartForLine(sections, line);
    if (part >= sections.length)
      return NextResponse.json({ error: "Part unavailable" }, { status: 404 });
    return NextResponse.json(
      {
        id: item.id,
        title: item.title,
        kind: item.kind,
        sha256: item.sha256,
        part,
        total: sections.length,
        content: sections[part].content,
        startLine: sections[part].startLine,
        endLine: sections[part].endLine,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { error: "Source unavailable or integrity mismatch" },
      { status: 503 },
    );
  }
}
