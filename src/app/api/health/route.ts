import { NextResponse } from "next/server";
import release from "@/lib/generated/release-metadata.json";
export const dynamic = "force-dynamic";
export async function GET() {
  const deployedAt = process.env.AZKAR_DEPLOYED_AT;
  return NextResponse.json(
    {
      status: "ok",
      service: "azkar-web",
      time: new Date().toISOString(),
      release: {
        ...release,
        deployedAt:
          deployedAt && Number.isFinite(Date.parse(deployedAt))
            ? new Date(deployedAt).toISOString()
            : null,
      },
      databaseMigrationVersion: null,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
