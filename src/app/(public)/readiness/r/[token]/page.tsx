import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadSharedReadinessReport } from "@/lib/data/public-pages";
import { ReadinessSharePage } from "@/components/public/public-pages";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Readiness report",
};

export default async function SharedReadinessReportPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const report = await loadSharedReadinessReport(token);
  if (!report) notFound();

  return <ReadinessSharePage report={report} />;
}
