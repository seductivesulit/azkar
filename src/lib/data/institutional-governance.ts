import "server-only";
import { prisma } from "@/lib/db";
import {
  institutionalOperator,
  jurisdictionNotice,
  type InstitutionalDeclaration,
} from "@/lib/domain/institutional-governance";
import type { Prisma } from "@prisma/client";
export async function recordInstitutionalProfile(
  tx: Prisma.TransactionClient,
  organizationId: string,
  value: InstitutionalDeclaration,
) {
  await tx.$executeRaw`INSERT INTO "AzkarInstitutionalProfile" ("organizationId","operatingCountry","targetMarket","pathway","recordedAt") VALUES (${organizationId},${value.operatingCountry},${value.targetMarket},${value.pathway},${new Date().toISOString()})`;
}
export async function loadInstitutionalProfile(organizationId: string, country: string | null) {
  const records = await prisma.$queryRaw<
    (InstitutionalDeclaration & { recordedAt: string })[]
  >`SELECT "operatingCountry","targetMarket","pathway","recordedAt" FROM "AzkarInstitutionalProfile" WHERE "organizationId"=${organizationId}`;
  return {
    operator: institutionalOperator,
    organisation: {
      domicile: country,
      operatingCountry: records[0]?.operatingCountry ?? null,
      targetMarket: records[0]?.targetMarket ?? null,
      pathway: records[0]?.pathway ?? "ASSESSMENT_REQUIRED",
      status: records[0] ? "DECLARED" : "NOT_RECORDED",
      recordedAt: records[0]?.recordedAt ?? null,
    },
    notice: jurisdictionNotice,
  };
}
