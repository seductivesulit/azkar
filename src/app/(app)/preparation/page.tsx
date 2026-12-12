import { requireUser } from "@/lib/auth/guard";
import { can } from "@/lib/domain/rbac";
import { notFound } from "next/navigation";
import { PreparationView } from "@/components/preparation/preparation-view";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; case?: string }>;
}) {
  const params = await searchParams;
  const c = await requireUser();
  if (!c.organizationId || !can(c.role, "dashboard:view")) notFound();
  return (
    <PreparationView
      canExport={can(c.role, "compliance:export")}
      initialMode={params.mode === "practice" ? "practice" : "application"}
      initialCase={typeof params.case === "string" ? params.case : "default"}
    />
  );
}
