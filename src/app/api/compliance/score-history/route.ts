import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { buildScoreHistory } from "@/lib/data/dashboard";

export async function GET() {
  const result = await resolveApiSession();
  if (!result.ok) return result.response;

  return NextResponse.json(await buildScoreHistory(result.session.organizationId));
}
