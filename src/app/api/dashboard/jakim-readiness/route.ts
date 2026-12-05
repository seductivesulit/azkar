import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { buildReadiness } from "@/lib/data/dashboard";

export async function GET() {
  const result = await resolveApiSession();
  if (!result.ok) return result.response;

  const readiness = await buildReadiness(result.session.organizationId);
  return NextResponse.json({
    score: readiness.score,
    level: readiness.level,
    levelBlocked: readiness.levelBlocked,
    blockingNcrs: readiness.blockingNcrs,
    scoreBreakdown: readiness.scoreBreakdown,
    neutralizedPillars: readiness.neutralizedPillars,
    recommendations: readiness.recommendations,
    disclaimer: readiness.disclaimer,
  });
}
