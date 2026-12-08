import { requireUser } from "@/lib/auth/guard";
import { can } from "@/lib/domain/rbac";
import { notFound } from "next/navigation";
import { CurriculumDesk } from "@/components/azkar/curriculum-desk";
export default async function Page() {
  const c = await requireUser("/curriculum");
  if (!c.organizationId || !can(c.role, "dashboard:view")) notFound();
  return <CurriculumDesk />;
}
