import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadInvitation } from "@/lib/data/public-pages";
import { InvitationPage } from "@/components/public/public-pages";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Accept the invitation",
};

export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const invitation = await loadInvitation(token);
  if (!invitation) notFound();

  return <InvitationPage invitation={invitation} />;
}
