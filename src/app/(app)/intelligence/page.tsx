import { requireUser } from "@/lib/auth/guard";
import { can } from "@/lib/domain/rbac";
import { notFound } from "next/navigation";
import { AiDesk } from "@/components/azkar/ai-desk";
import { resolveAiProcessingMode } from "@/lib/domain/azkar-ai-processing";
export default async function Page() {
  const c = await requireUser("/intelligence");
  if (!c.organizationId || !can(c.role, "dashboard:view")) notFound();
  return <AiDesk processingMode={resolveAiProcessingMode(process.env)} />;
}
