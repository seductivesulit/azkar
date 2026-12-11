import { requireUser } from "@/lib/auth/guard";
import { notFound } from "next/navigation";
import { can } from "@/lib/domain/rbac";
import { linkStatus } from "@/lib/data/telegram-link";
import { TelegramPairing } from "@/components/azkar/telegram-pairing";
export default async function Page() {
  const c = await requireUser("/telegram");
  if (!c.organizationId || !can(c.role, "dashboard:view")) notFound();
  return <TelegramPairing initialLinked={await linkStatus(c.user.id, c.organizationId)} />;
}
