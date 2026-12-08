import { requireUser } from "@/lib/auth/guard";
import { can } from "@/lib/domain/rbac";
import { notFound } from "next/navigation";
import { PublicReferenceDesk } from "@/components/azkar/public-reference-desk";
export default async function Page() {
  const c = await requireUser("/public-references");
  if (!c.organizationId || !can(c.role, "dashboard:view")) notFound();
  return <PublicReferenceDesk />;
}
