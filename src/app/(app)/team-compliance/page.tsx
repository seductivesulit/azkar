import { requireUser } from "@/lib/auth/guard";
import { can } from "@/lib/domain/rbac";
import { notFound } from "next/navigation";
import { TeamDesk } from "@/components/azkar/team-desk";
export default async function Page() {
  const c = await requireUser("/team-compliance");
  if (!c.organizationId || !can(c.role, "dashboard:view")) notFound();
  return <TeamDesk />;
}
