import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "Guides",
};

export const dynamic = "force-dynamic";

export default async function GuidesPage() {
  const articles = await prisma.help_articles.findMany({
    where: { isPublished: true },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      slug: true,
      title: true,
      titleEn: true,
      summary: true,
      summaryEn: true,
      mhmsReference: true,
    },
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight text-tq-ink">Guides</h1>
      {articles.length === 0 ? (
        <p className="text-sm text-tq-mut">No guides have been published yet.</p>
      ) : (
        <ul className="space-y-3">
          {articles.map((article) => (
            <li key={article.id} className="tq-card p-4">
              <Link
                href={`/help/guides/${article.slug}`}
                className="text-sm font-medium text-tq-ink hover:underline"
              >
                {article.titleEn ?? article.title}
              </Link>
              <p className="mt-1 text-xs text-tq-mut">{article.summaryEn ?? article.summary}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
