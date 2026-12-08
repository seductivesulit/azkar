import { NextResponse, type NextRequest } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { buildUpcomingDeadlines } from "@/lib/data/dashboard";

export async function GET(request: NextRequest) {
  const result = await resolveApiSession();
  if (!result.ok) return result.response;

  const horizon = Number(request.nextUrl.searchParams.get("horizonDays") ?? 90);
  const horizonDays = Number.isFinite(horizon) && horizon > 0 ? horizon : 90;

  return NextResponse.json(
    await buildUpcomingDeadlines(result.session.organizationId, horizonDays),
  );
}
