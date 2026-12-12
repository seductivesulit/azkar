import { requireUser } from "@/lib/auth/guard";
import { can } from "@/lib/domain/rbac";
import { notFound } from "next/navigation";
import { EvidenceReviewDesk } from "@/components/azkar/evidence-review-desk";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ case?: string; revision?: string }>;
}) {
  const c = await requireUser("/evidence-review");
  if (!c.organizationId || !can(c.role, "dashboard:view")) notFound();
  const p = await searchParams;
  return <EvidenceReviewDesk initialCase={p.case ?? ""} revision={Number(p.revision ?? 0)} />;
}
