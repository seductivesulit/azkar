import { requireUser } from "@/lib/auth/guard";
import { can } from "@/lib/domain/rbac";
import { notFound } from "next/navigation";
import { RegulatoryDesk } from "@/components/azkar/regulatory-desk";
export default async function Page() {
  const c = await requireUser("/regulatory");
  if (!c.organizationId || !can(c.role, "dashboard:view")) notFound();
  return <RegulatoryDesk />;
}
