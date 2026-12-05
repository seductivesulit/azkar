import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadGuideArticle } from "@/lib/data/public-pages";
import { GuidePage } from "@/components/public/public-pages";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Guide",
};

export default async function GuideArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await loadGuideArticle(slug);
  if (!article) notFound();

  return <GuidePage article={article} />;
}
