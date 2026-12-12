import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { can } from "@/lib/domain/rbac";
import {
  sourceInventory,
  originalAccess,
  availableOriginal,
} from "@/lib/data/azkar-source-archive";
export const dynamic = "force-dynamic";
export async function GET() {
  const r = await resolveApiSession();
  if (!r.ok) return r.response;
  const s = r.session;
  if (!s.organizationId || !can(s.role, "has:approve"))
    return NextResponse.json({ error: "Source review permission required" }, { status: 403 });
  const v = await sourceInventory(),
    enabled = originalAccess(s.organizationId);
  return NextResponse.json(
    {
      ...v,
      originalAccess: enabled,
      inventory: v.inventory.map((x) => ({
        ...x,
        originalAvailable: enabled && availableOriginal(x),
      })),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
