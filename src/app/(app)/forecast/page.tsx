import { requireUser } from "@/lib/auth/guard";
import { can } from "@/lib/domain/rbac";
import { notFound } from "next/navigation";
import { ForecastDesk } from "@/components/azkar/forecast-desk";
export default async function Page() {
  const c = await requireUser("/forecast");
  if (!c.organizationId || !can(c.role, "members:update")) notFound();
  return <ForecastDesk />;
}
