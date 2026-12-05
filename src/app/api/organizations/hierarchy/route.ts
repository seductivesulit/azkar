import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { prisma } from "@/lib/db";

export async function GET() {
  const result = await resolveApiSession();
  if (!result.ok) return result.response;

  const organizationId = result.session.organizationId;
  const organization = await prisma.organizations.findUnique({
    where: { id: organizationId },
    select: { parentOrganizationId: true },
  });

  const parent = organization?.parentOrganizationId
    ? await prisma.organizations.findUnique({
        where: { id: organization.parentOrganizationId },
        select: { id: true, name: true, slug: true, isHeadquarters: true },
      })
    : null;

  const subsidiaries = await prisma.organizations.findMany({
    where: { parentOrganizationId: organizationId },
    select: { id: true, name: true, slug: true, isHeadquarters: true },
  });

  return NextResponse.json({
    parent: parent ?? null,
    subsidiaries,
    isHeadquarters: !organization?.parentOrganizationId,
  });
}
