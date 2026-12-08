import { requireUser } from "@/lib/auth/guard";
import { can } from "@/lib/domain/rbac";
import { notFound } from "next/navigation";
import { ControlledDocumentDesk } from "@/components/azkar/controlled-document-desk";
export default async function Page() {
  const c = await requireUser("/controlled-documents");
  if (!c.organizationId || !can(c.role, "documents:view")) notFound();
  return <ControlledDocumentDesk />;
}
