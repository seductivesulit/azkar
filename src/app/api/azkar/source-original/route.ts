import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { can } from "@/lib/domain/rbac";
import { originalAccess, originalSource } from "@/lib/data/azkar-source-archive";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const r = await resolveApiSession();
  if (!r.ok) return r.response;
  const s = r.session;
  if (!s.organizationId || !can(s.role, "has:approve") || !originalAccess(s.organizationId))
    return NextResponse.json(
      { error: "Original source access is not enabled for this organization" },
      { status: 403 },
    );
  const digest = new URL(req.url).searchParams.get("sha256") ?? "";
  const source = await originalSource(s.organizationId, digest);
  if (!source)
    return NextResponse.json(
      { error: "Original source unavailable, changed or unsupported" },
      { status: 404 },
    );
  return new Response(new Uint8Array(source.bytes), {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition":
        'attachment; filename="' + source.name.replace(/[^a-zA-Z0-9_.-]/g, "_") + '"',
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
