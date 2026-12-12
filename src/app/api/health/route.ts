import { NextResponse } from "next/server";
import release from "@/lib/generated/release-metadata.json";
import { prisma } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function GET() {
  const deployedAt = process.env.AZKAR_DEPLOYED_AT;
  let databaseMigrationVersion: string | null = null;
  try {
    const migrations = await prisma.$queryRaw<
      { migration_name: string }[]
    >`SELECT "migration_name" FROM "_prisma_migrations" WHERE "finished_at" IS NOT NULL AND "rolled_back_at" IS NULL ORDER BY "finished_at" DESC LIMIT 1`;
    databaseMigrationVersion = migrations[0]?.migration_name ?? null;
  } catch {
    // Health response reveals no database path, credentials or internal error.
  }
  const ready = databaseMigrationVersion !== null;
  return NextResponse.json(
    {
      status: ready ? "ok" : "degraded",
      service: "azkar-web",
      time: new Date().toISOString(),
      release: {
        ...release,
        deployedAt:
          deployedAt && Number.isFinite(Date.parse(deployedAt))
            ? new Date(deployedAt).toISOString()
            : null,
      },
      databaseMigrationVersion,
    },
    { status: ready ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
