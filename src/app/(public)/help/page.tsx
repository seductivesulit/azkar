import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Help Center",
};

export const dynamic = "force-dynamic";

export default async function HelpPage() {
  const articles = await prisma.help_articles.findMany({
    where: { isPublished: true },
    orderBy: { sortOrder: "asc" },
    take: 12,
    select: {
      id: true,
      slug: true,
      title: true,
      titleEn: true,
      summary: true,
      summaryEn: true,
      category: true,
      mhmsReference: true,
    },
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-tq-ink">Help Center</h1>
        <p className="mt-1 text-sm text-tq-mut">
          Guidance for the Halal certification workflows, with the MHMS 2020 clause each article
          refers to.
        </p>
        <nav className="mt-4 flex flex-wrap gap-3 text-sm">
          <Link href="/help/faq" className="text-tq-ink hover:underline">
            FAQ
          </Link>
          <Link href="/help/guides" className="text-tq-ink hover:underline">
            Guides
          </Link>
          <Link href="/help/changelog" className="text-tq-ink hover:underline">
            Changelog
          </Link>
          <Link href="/help/contact" className="text-tq-ink hover:underline">
            Contact
          </Link>
        </nav>
      </header>

      {articles.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-sm text-tq-mut">
            No published articles yet. Seed the database to load the guidance library.
          </CardContent>
        </Card>
      ) : (
        <ul className="grid gap-3">
          {articles.map((article) => (
            <li key={article.id}>
              <Card>
                <CardHeader>
                  <CardTitle>
                    <Link href={`/help/guides/${article.slug}`} className="hover:underline">
                      {article.titleEn ?? article.title}
                    </Link>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-tq-mut">{article.summaryEn ?? article.summary}</p>
                  {article.mhmsReference ? (
                    <p className="mt-2 text-xs text-tq-ctl">{article.mhmsReference}</p>
                  ) : null}
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
