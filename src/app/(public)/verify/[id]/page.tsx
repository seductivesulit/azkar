import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadPublicCertificate } from "@/lib/data/public-pages";
import { CertificateVerificationPage } from "@/components/public/public-pages";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Certificate verification",
};

export default async function VerifyCertificatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const certificate = await loadPublicCertificate(id);
  if (!certificate) notFound();

  return <CertificateVerificationPage certificate={certificate} />;
}
