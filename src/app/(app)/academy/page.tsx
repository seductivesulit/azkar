import Link from "next/link";
import { requireUser } from "@/lib/auth/guard";
import { can } from "@/lib/domain/rbac";
import { notFound } from "next/navigation";
import { Academy } from "@/components/azkar/academy";
export default async function Page() {
  const c = await requireUser("/academy");
  if (!c.organizationId || !can(c.role, "dashboard:view")) notFound();
  return (
    <>
      {can(c.role, "training_plans:manage") && (
        <div className="mb-4 rounded-xl border border-tq-ln p-4">
          <Link className="font-semibold underline" href="/academy/studio">
            Interactive practice authoring preview
          </Link>
          <p className="text-sm text-tq-mut">
            Reviewer-only original lessons and branching practice. Not yet approved learning
            content.
          </p>
        </div>
      )}
      <Academy />
    </>
  );
}
