import { NextResponse, type NextRequest } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { getAlertSummary } from "@/lib/data/organization";

export async function GET(request: NextRequest) {
  const result = await resolveApiSession();
  if (!result.ok) return result.response;

  const limit = Number(request.nextUrl.searchParams.get("limit") ?? 50);
  const capped = Number.isFinite(limit) && limit > 0 ? Math.min(limit, 200) : 50;
  const summary = await getAlertSummary(result.session.organizationId);

  return NextResponse.json({
    alerts: summary.alerts.slice(0, capped),
    stats: summary.stats,
    count: Math.min(summary.alerts.length, capped),
    total: summary.alerts.length,
    cached: false,
  });
}
