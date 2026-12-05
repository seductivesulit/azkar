import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadSupplierPortal } from "@/lib/data/public-pages";
import { SupplierPortalPage } from "@/components/public/public-pages";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Supplier portal",
};

export default async function SupplierPortalTokenPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const portal = await loadSupplierPortal(token);
  if (!portal) notFound();

  return <SupplierPortalPage portal={portal} />;
}
