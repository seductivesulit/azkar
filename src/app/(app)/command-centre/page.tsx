import { requireUser } from "@/lib/auth/guard";
import { can } from "@/lib/domain/rbac";
import { notFound } from "next/navigation";
import { CommandCentre } from "@/components/azkar/command-centre";
export default async function Page() {
  const c = await requireUser("/command-centre");
  if (!c.organizationId || !can(c.role, "dashboard:view")) notFound();
  return <CommandCentre role={c.role} />;
}
