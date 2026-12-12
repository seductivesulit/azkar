import type { Metadata } from "next";
import { cookies } from "next/headers";
import { requireUser } from "@/lib/auth/guard";
import { buildDashboardViewData } from "@/lib/data/dashboard-view";
import { resolveLocale } from "@/lib/i18n";
import { DashboardView } from "@/components/dashboard/dashboard-view";

export const metadata: Metadata = {
  title: "Dashboard",
};

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { user, organizationId } = await requireUser("/dashboard");
  const [data, cookieStore] = await Promise.all([
    buildDashboardViewData(user, organizationId),
    cookies(),
  ]);

  return (
    <DashboardView data={data} locale={resolveLocale(cookieStore.get("azkar-locale")?.value)} />
  );
}
