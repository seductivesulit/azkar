import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { prisma } from "@/lib/db";

export async function GET() {
  const result = await resolveApiSession();
  if (!result.ok) return result.response;

  const { context } = result.session;
  const organization = context.organizationId
    ? await prisma.organizations.findUnique({
        where: { id: context.organizationId },
        select: { halalExecutiveId: true },
      })
    : null;

  return NextResponse.json({
    role: context.role,
    isHalalExecutive: context.user.isHalalExecutive === true,
    organizationHasHalalExecutive: Boolean(organization?.halalExecutiveId),
  });
}
