import { NextResponse, type NextRequest } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { buildTimeline } from "@/lib/data/dashboard";

export async function GET(request: NextRequest) {
  const result = await resolveApiSession();
  if (!result.ok) return result.response;

  const period = request.nextUrl.searchParams.get("months") ?? "30D";
  return NextResponse.json(await buildTimeline(result.session.organizationId, period));
}
