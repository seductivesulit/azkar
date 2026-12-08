import "server-only";
import { prisma } from "@/lib/db";
import { randomUUID } from "node:crypto";
import { sources } from "./azkar-knowledge";
import { originalAccess } from "./azkar-source-archive";
import { publisherRegister } from "@/lib/domain/azkar-regulatory";
type Review = {
  licenseNote?: string | null;
  id: string;
  sourceId: string;
  sha256: string;
  status: string;
  version: string;
  effectiveDate: string;
  scope: string;
  note: string;
  reviewerId: string;
  createdAt: string;
};
export async function regulatoryData(org: string) {
  const list = await sources(),
    history = await prisma.$queryRaw<
      Review[]
    >`SELECT r."id",r."sourceId",r."sha256",r."status",r."version",r."effectiveDate",r."scope",r."note",r."reviewerId",r."createdAt",a."licenseNote" FROM "AzkarSourceReview" r LEFT JOIN "AzkarStandardAuthorization" a ON a."reviewId"=r."id" AND a."org"=r."org" AND a."sourceId"=r."sourceId" AND a."sha256"=r."sha256" WHERE r."org"=${org} ORDER BY "createdAt" DESC LIMIT 5000`;
  return {
    originalAccess: originalAccess(org),
    publishers: publisherRegister,
    sources: list.map((s) => {
      const h = history.filter((r) => r.sourceId === s.id),
        current = h.find((r) => r.sha256 === s.sha256);
      return {
        id: s.id,
        title: s.title,
        kind: s.kind,
        url: s.url,
        sha256: s.sha256,
        bytes: s.bytes,
        ingestedAt: s.ingestedAt,
        edition: s.edition,
        quality: s.quality,
        note: s.note,
        origin: s.origin,
        facsimile: s.facsimile,
        facsimileSha256: s.facsimileSha256,
        facsimilePages: s.facsimilePages,
        pageCoverageVerified: s.pageCoverageVerified,
        reviewStatus: current?.status ?? "pending-review",
        changed: !!h.length && !current,
        review: current ?? null,
        history: h,
      };
    }),
  };
}
function field(v: unknown, max: number, required = false) {
  if (typeof v !== "string" || v.length > max || (required && !v.trim()))
    throw Error("Invalid review field");
  return v.trim();
}
export async function reviewSource(org: string, user: string, b: Record<string, unknown>) {
  const sourceId = field(b.sourceId, 80, true),
    sha256 = field(b.sha256, 64, true),
    status = field(b.status, 40, true),
    version = field(b.version ?? "", 160, status === "reviewed"),
    effectiveDate = field(b.effectiveDate ?? "", 10),
    scope = field(b.scope, 4000, true),
    note = field(b.note, 4000, true);
  if (
    !["reviewed", "needs-revision", "superseded", "pending-review"].includes(status) ||
    (effectiveDate &&
      (!/^\d{4}-\d{2}-\d{2}$/.test(effectiveDate) ||
        !Number.isFinite(Date.parse(effectiveDate)) ||
        new Date(effectiveDate).toISOString().slice(0, 10) !== effectiveDate))
  )
    throw Error("Invalid review status or date");
  const s = (await sources()).find((s) => s.id === sourceId);
  if (!s || s.sha256 !== sha256) throw Error("Source changed; reload before reviewing");
  const id = randomUUID(),
    createdAt = new Date().toISOString();
  const licensed = s.kind === "standard-review" && status === "reviewed";
  const licenseNote = licensed ? field(b.licenseNote, 4000, true) : "";
  if (licensed && (b.licenseConfirmed !== true || s.quality !== "text"))
    throw Error("Confirm authorized use and complete text edition before standard review");
  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`INSERT INTO "AzkarSourceReview" ("id","org","sourceId","sha256","status","version","effectiveDate","scope","note","reviewerId","createdAt") VALUES (${id},${org},${sourceId},${sha256},${status},${version},${effectiveDate},${scope},${note},${user},${createdAt})`;
    if (licensed)
      await tx.$executeRaw`INSERT INTO "AzkarStandardAuthorization" VALUES (${id},${org},${sourceId},${sha256},${licenseNote})`;
  });
  return {
    licenseNote,
    id,
    sourceId,
    sha256,
    status,
    version,
    effectiveDate,
    scope,
    note,
    reviewerId: user,
    createdAt,
  };
}

export async function sourceReviewMap(org: string) {
  const rows = await prisma.$queryRaw<
    Review[]
  >`SELECT r."id",r."sourceId",r."sha256",r."status",r."version",r."effectiveDate",r."scope",r."note",r."reviewerId",r."createdAt",a."licenseNote" FROM "AzkarSourceReview" r LEFT JOIN "AzkarStandardAuthorization" a ON a."reviewId"=r."id" AND a."org"=r."org" AND a."sourceId"=r."sourceId" AND a."sha256"=r."sha256" WHERE r."org"=${org} ORDER BY "createdAt" DESC LIMIT 5000`;
  const result: Record<
    string,
    {
      sha256: string;
      status: string;
      version: string;
      effectiveDate: string;
      primaryEligible: boolean;
    }
  > = {};
  const items = await sources();
  for (const item of items) {
    const row = rows.find((r) => r.sourceId === item.id && r.sha256 === item.sha256);
    if (row)
      result[item.id] = {
        sha256: row.sha256,
        status: row.status,
        version: row.version,
        effectiveDate: row.effectiveDate,
        primaryEligible:
          ["official-copy", "licensed-standard"].includes(item.kind) ||
          (item.kind === "standard-review" && item.quality === "text" && !!row.licenseNote),
      };
  }
  return result;
}
