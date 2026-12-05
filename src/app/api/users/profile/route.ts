import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";

export async function GET() {
  const result = await resolveApiSession();
  if (!result.ok) return result.response;

  const { user } = result.session.context;
  return NextResponse.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive !== false,
    createdAt: user.createdAt?.toISOString() ?? null,
    organizationId: user.organizationId,
    isHalalExecutive: user.isHalalExecutive === true,
  });
}
