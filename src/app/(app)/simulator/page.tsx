import { requireUser } from "@/lib/auth/guard";
import { can } from "@/lib/domain/rbac";
import { notFound } from "next/navigation";
import { SimulationDesk } from "@/components/azkar/simulation-desk";
export default async function Page() {
  const c = await requireUser("/simulator");
  if (!c.organizationId || !can(c.role, "dashboard:view")) notFound();
  return <SimulationDesk />;
}
