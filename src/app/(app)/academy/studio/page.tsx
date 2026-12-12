import { requireUser } from "@/lib/auth/guard";
import { can } from "@/lib/domain/rbac";
import { notFound } from "next/navigation";
import { PracticeStudio } from "@/components/azkar/practice-studio";
export default async function Page() {
  const c = await requireUser("/academy/studio");
  if (!c.organizationId || !can(c.role, "training_plans:manage")) notFound();
  return <PracticeStudio />;
}
