import "server-only";
import { prisma } from "@/lib/db";
import { createHash, randomUUID } from "node:crypto";
import { catalogue, activeCatalogue, type Workspace } from "@/lib/domain/preparation";
import { clauseBaseline } from "@/lib/domain/azkar-clause-baseline";
import { sources, readVerifiedSource } from "./azkar-knowledge";
import { sourceReviewMap } from "./azkar-regulatory";
const norm = (s: string) => s.normalize("NFKC").replace(/\s+/g, " ").trim().toLowerCase();
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
type Review = {
  id: string;
  requirementId: string;
  sourceId: string;
  sha256: string;
  locator: string;
  excerptHash: string;
  version: string;
  note: string;
  status: string;
  reviewerId: string;
  createdAt: string;
};
function pageText(body: string, page: number) {
  const re = new RegExp("===== PDF PAGE " + page + " =====\\r?\\n");
  const section = body.split(re)[1];
  return section?.split(/===== PDF PAGE \d+ =====/)[0] ?? "";
}
export async function clauseRegister(org: string) {
  const [items, reviewMap, history] = await Promise.all([
    sources(),
    sourceReviewMap(org),
    prisma.$queryRaw<
      Review[]
    >`SELECT "id","requirementId","sourceId","sha256","locator","excerptHash","version","note","status","reviewerId","createdAt" FROM "AzkarClauseReview" WHERE "org"=${org} ORDER BY "createdAt" DESC LIMIT 5000`,
  ]);
  const mhms = items.find((s) => s.id === "mhms" && s.kind === "official-copy");
  let body = "";
  if (mhms) body = await readVerifiedSource(mhms.id);
  const rows = catalogue.map((r) => {
    const base = clauseBaseline[r.key],
      candidate =
        base && mhms && norm(pageText(body, base.page)).includes(norm(base.anchor))
          ? { page: base.page, sourceId: mhms.id, sha256: mhms.sha256, finding: base.finding }
          : null;
    const review = history.find((h) => h.requirementId === r.id);
    const source =
      review && items.find((s) => s.id === review.sourceId && s.sha256 === review.sha256);
    const sr = source && reviewMap[source.id];
    const current =
      !!source &&
      sr?.sha256 === source.sha256 &&
      sr.status === "reviewed" &&
      sr.primaryEligible &&
      sr.version === review?.version;
    return {
      id: r.id,
      key: r.key,
      title: r.title,
      document: r.document,
      clause: r.clause,
      kind: r.kind ?? "GUIDANCE",
      candidate,
      review: review ?? null,
      status:
        review && current
          ? review.status
          : review
            ? "source-review-required"
            : candidate
              ? "text-compared"
              : "unverified",
    };
  });
  return {
    rows,
    sources: items
      .filter(
        (s) =>
          ["official-copy", "licensed-standard"].includes(s.kind) ||
          (s.kind === "standard-review" && reviewMap[s.id]?.primaryEligible),
      )
      .map((s) => ({
        id: s.id,
        title: s.title,
        sha256: s.sha256,
        version: reviewMap[s.id]?.version ?? "",
        reviewed: reviewMap[s.id]?.status === "reviewed",
      })),
  };
}
export async function recordClauseReview(org: string, user: string, b: Record<string, unknown>) {
  const r = catalogue.find((r) => r.id === b.requirementId);
  if (!r || r.kind !== "REGULATORY") throw Error("Only regulatory catalogue rows may be validated");
  const str = (v: unknown, n: number) => {
    if (typeof v !== "string" || !v.trim() || v.length > n) throw Error("Invalid review field");
    return v.trim();
  };
  const sourceId = str(b.sourceId, 80),
    sha256 = str(b.sha256, 64),
    locator = str(b.locator, 200),
    excerpt = str(b.excerpt, 3000),
    version = str(b.version, 160),
    note = str(b.note, 4000),
    status = str(b.status, 40);
  if (
    !["validated", "needs-correction", "not-applicable"].includes(status) ||
    norm(excerpt).length < 24
  )
    throw Error("Select a review decision and a substantive exact excerpt");
  const s = (await sources()).find(
    (s) =>
      s.id === sourceId &&
      s.sha256 === sha256 &&
      ["official-copy", "licensed-standard", "standard-review"].includes(s.kind),
  );
  if (!s) throw Error("Use a verified primary or licensed standard copy, not research notes");
  const sr = (await sourceReviewMap(org))[sourceId];
  if (
    !sr ||
    sr.sha256 !== sha256 ||
    sr.status !== "reviewed" ||
    !sr.primaryEligible ||
    sr.version !== version
  )
    throw Error("Review the exact source edition first");
  const body = await readVerifiedSource(sourceId),
    page = locator.match(/^PDF page (\d+)$/i);
  if (!page) throw Error("Enter PDF page N as the source locator");
  const text = pageText(body, Number(page[1]));
  if (!norm(text).includes(norm(excerpt)))
    throw Error("Excerpt not found on the specified source page");
  const id = randomUUID(),
    createdAt = new Date().toISOString();
  await prisma.$executeRaw`INSERT INTO "AzkarClauseReview" VALUES (${id},${org},${r.id},${sourceId},${sha256},${locator},${hash(norm(excerpt))},${version},${note},${status},${user},${createdAt})`;
  return { id };
}

export async function clauseCoverage(org: string, w: Workspace) {
  const ids = new Set(
      activeCatalogue(w)
        .filter((r) => r.kind === "REGULATORY")
        .map((r) => r.id),
    ),
    rows = (await clauseRegister(org)).rows.filter((r) => ids.has(r.id)),
    validated = rows.filter((r) => r.status === "validated").length,
    excluded = rows.filter((r) => r.status === "not-applicable").length;
  return {
    total: ids.size,
    validated,
    excluded,
    unresolved: ids.size - validated - excluded,
    complete: ids.size > 0 && ids.size === validated + excluded,
  };
}
