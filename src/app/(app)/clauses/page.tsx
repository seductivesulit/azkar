import { requireUser } from "@/lib/auth/guard";
import { notFound } from "next/navigation";
import { can } from "@/lib/domain/rbac";
import { ClauseDesk } from "@/components/azkar/clause-desk";
export default async function Page() {
  const c = await requireUser("/clauses");
  if (!c.organizationId || !can(c.role, "dashboard:view")) notFound();
  return <ClauseDesk />;
}
