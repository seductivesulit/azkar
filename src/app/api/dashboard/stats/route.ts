import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { buildDashboardStats } from "@/lib/data/dashboard";

export async function GET() {
  const result = await resolveApiSession();
  if (!result.ok) return result.response;

  return NextResponse.json(await buildDashboardStats(result.session.organizationId));
}
