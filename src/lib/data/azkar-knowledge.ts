// Server-side filesystem and local embedding index; never import into client components.
import { semanticRank, buildSemanticIndex } from "./azkar-semantic";
import { fuse } from "@/lib/domain/azkar-hybrid";
import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
type Source = {
  id: string;
  title: string;
  file: string;
  kind: string;
  url: string;
  sha256: string;
  bytes: number;
  reviewStatus: string;
  ingestedAt: string;
  origin?: string;
  originSha256?: string;
  edition?: string;
  quality?: string;
  note?: string;
  facsimile?: string;
  facsimileSha256?: string;
  facsimilePages?: number;
  pageCoverageVerified?: boolean;
  trainingCategory?: string;
  trainingMode?: string;
  trainingSections?: { title: string; page: number }[];
  sourcePages?: number;
  textPages?: number;
};
export type Passage = {
  id: string;
  source: string;
  sha256: string;
  title: string;
  locator: string;
  kind: string;
  reviewStatus: string;
  url: string;
  text: string;
};
export type SourceReview = {
  status: string;
  sha256: string;
  version: string;
  effectiveDate: string;
};
const dir = process.env.AZKAR_KNOWLEDGE_DIR || path.join(process.cwd(), "knowledge", "azkar");
export async function sources(sourceDir = dir): Promise<Source[]> {
  try {
    const a: unknown = JSON.parse(await fs.readFile(path.join(sourceDir, "manifest.json"), "utf8"));
    if (!Array.isArray(a) || a.length > 1000) throw Error("Invalid source manifest");
    const seen = new Set<string>();
    return a.map((s) => {
      if (
        !s ||
        typeof s.id !== "string" ||
        !/^[a-z0-9][a-z0-9-]{0,79}$/.test(s.id) ||
        seen.has(s.id) ||
        typeof s.title !== "string" ||
        typeof s.sha256 !== "string" ||
        !/^[0-9a-f]{64}$/.test(s.sha256) ||
        !Number.isSafeInteger(s.bytes) ||
        s.bytes < 0 ||
        s.bytes > 20000000 ||
        typeof s.kind !== "string" ||
        typeof s.url !== "string" ||
        typeof s.reviewStatus !== "string" ||
        typeof s.ingestedAt !== "string"
      )
        throw Error("Invalid source metadata");
      seen.add(s.id);
      return s as Source;
    });
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw e;
  }
}
async function read(s: Source, sourceDir = dir) {
  const b = await fs.readFile(path.join(sourceDir, s.id + ".txt"));
  if (b.length !== s.bytes || createHash("sha256").update(b).digest("hex") !== s.sha256)
    throw Error("Knowledge integrity mismatch");
  return b.toString("utf8");
}
export async function readVerifiedSource(id: string) {
  const s = (await sources()).find((s) => s.id === id);
  if (!s) throw Error("Unknown source");
  return read(s);
}
export async function course(id: string) {
  const s = (await sources()).find(
    (x) => x.id === id && ["training", "training-reference"].includes(x.kind),
  );
  if (!s) return null;
  return { source: s, content: await read(s) };
}
const stop = new Set([
  "the",
  "and",
  "for",
  "with",
  "from",
  "what",
  "should",
  "this",
  "that",
  "how",
  "does",
  "yang",
  "dan",
  "dalam",
  "untuk",
  "dengan",
  "atau",
  "oleh",
  "pada",
  "adalah",
  "ini",
  "itu",
  "apakah",
  "bagaimana",
]);
function words(s: string) {
  return (
    s
      .toLowerCase()
      .normalize("NFKC")
      .match(/[\p{L}\p{N}]{2,}/gu) ?? []
  ).filter((w) => !stop.has(w));
}
const synonyms = [
  ["traceability", "trace", "recall", "ketertelusuran", "kebolehkesanan", "penarikan"],
  ["warehouse", "warehousing", "storage", "gudang", "penggudangan", "penyimpanan"],
  ["supplier", "suppliers", "pembekal"],
  ["ingredient", "ingredients", "material", "bahan", "ramuan"],
  ["certificate", "certification", "sijil", "pensijilan", "sphm"],
  ["audit", "auditing", "pengauditan"],
  ["training", "competency", "latihan", "kompetensi"],
  ["risk", "hazard", "risiko"],
  ["segregation", "segregate", "pengasingan", "asing"],
  ["cleaning", "sanitation", "pembersihan", "sanitasi"],
  ["executive", "eksekutif", "committee", "jawatankuasa", "jkhd"],
  ["corrective", "capa", "ncr", "ketidakakuran", "pembetulan"],
];
function chunks(s: Source, body: string): Passage[] {
  const out: Passage[] = [];
  let page = "start",
    heading = "",
    buffer = "",
    lineStart = 1;
  const push = (end: number) => {
    if (buffer.trim().length > 50) {
      for (let start = 0; start < buffer.length; start += 1600) {
        const excerpt = buffer.slice(Math.max(0, start - 120), start + 1600).trim();
        if (excerpt.length > 50)
          out.push({
            id: s.id + ":" + lineStart + "-" + end + ":" + start,
            source: s.id,
            sha256: s.sha256,
            title: s.title,
            locator: page + (heading ? " / " + heading : "") + " / lines " + lineStart + "–" + end,
            kind: s.kind,
            reviewStatus: s.reviewStatus,
            url: s.url,
            text: excerpt,
          });
      }
    }
    buffer = "";
    lineStart = end + 1;
  };
  const lines = body.split(/\r?\n/);
  lines.forEach((line, i) => {
    if (/^===== PDF PAGE/.test(line) || /^#{1,3} /.test(line)) {
      if (buffer) push(i);
      if (/^=====/.test(line)) page = line.trim();
      else heading = line.replace(/^#+ /, "").slice(0, 160);
      lineStart = i + 1;
    }
    buffer += line + "\n";
    if (buffer.length > 1250) push(i + 1);
  });
  if (buffer) push(lines.length);
  return out;
}
type Indexed = { p: Passage; terms: Map<string, number>; length: number; heading: Set<string> };
type Index = { docs: Indexed[]; df: Map<string, number>; average: number };
let cache: { version: string; index: Promise<Index> } | undefined;
async function buildIndex(items: Source[], sourceDir = dir): Promise<Index> {
  const docs: Indexed[] = [],
    df = new Map<string, number>();
  for (const s of items) {
    if (["superseded", "withdrawn"].includes(s.reviewStatus)) continue;
    for (const p of chunks(s, await read(s, sourceDir))) {
      const tokens = words(p.text),
        terms = new Map<string, number>(),
        heading = new Set(words(p.title + " " + p.locator));
      for (const t of tokens) terms.set(t, (terms.get(t) ?? 0) + 1);
      for (const t of new Set([...terms.keys(), ...heading])) df.set(t, (df.get(t) ?? 0) + 1);
      docs.push({ p, terms, length: tokens.length, heading });
    }
  }
  return {
    docs,
    df,
    average: Math.max(1, docs.reduce((n, d) => n + d.length, 0) / Math.max(1, docs.length)),
  };
}
async function index() {
  const items = await sources();
  const version = createHash("sha256")
    .update(
      JSON.stringify(items.map((s) => [s.id, s.sha256, s.title, s.kind, s.reviewStatus, s.url])),
    )
    .digest("hex");
  if (!cache || cache.version !== version) {
    const promise = buildIndex(items);
    cache = { version, index: promise };
    promise.catch(() => {
      if (cache?.version === version) cache = undefined;
    });
  }
  return cache.index;
}
export async function indexSemantic() {
  const reuseDir = process.env.AZKAR_SEMANTIC_REUSE_DIR;
  const reuse = reuseDir
    ? {
        dir: reuseDir,
        passages: (await buildIndex(await sources(reuseDir), reuseDir)).docs.map((d) => d.p),
      }
    : undefined;
  return buildSemanticIndex(
    (await index()).docs.map((d) => d.p),
    reuse,
  );
}
export async function retrieveDetailed(
  query: string,
  limit = 7,
  reviews: Record<string, SourceReview> = {},
  allow?: (p: Passage) => boolean,
  useSemantic = true,
): Promise<{ passages: Passage[]; mode: string }> {
  const primary = [...new Set(words(query))].slice(0, 40);
  if (!primary.length) return { passages: [], mode: "empty-query" };
  const terms = new Map(primary.map((t) => [t, 1]));
  for (const group of synonyms)
    if (group.some((w) => terms.has(w)))
      for (const t of group) if (!terms.has(t)) terms.set(t, 0.4);
  const idx = await index();
  const ranked = idx.docs
    .flatMap((d) => {
      if (allow && !allow(d.p)) return [];
      const review = reviews[d.p.source];
      const current = review?.sha256 === d.p.sha256 ? review : undefined;
      if (current && ["superseded", "needs-revision"].includes(current.status)) return [];
      let score = 0;
      for (const [t, w] of terms) {
        const f = d.terms.get(t) ?? 0,
          h = d.heading.has(t) ? 1 : 0;
        if (!f && !h) continue;
        const idf = Math.log(
          1 + (idx.docs.length - (idx.df.get(t) ?? 0) + 0.5) / ((idx.df.get(t) ?? 0) + 0.5),
        );
        score +=
          w * idf * (f ? (f * 2.2) / (f + 1.2 * (0.25 + (0.75 * d.length) / idx.average)) : 0) +
          w * idf * h * 0.8;
      }
      const p = current
        ? {
            ...d.p,
            reviewStatus:
              current.status === "reviewed"
                ? "internally-reviewed: " +
                  current.version +
                  (current.effectiveDate ? " effective " + current.effectiveDate : "")
                : current.status,
          }
        : d.p;
      return [
        {
          p,
          score:
            score *
            (p.kind === "official-copy" ? 1.25 : 1) *
            (current?.status === "reviewed" ? 1.15 : 1),
        },
      ];
    })
    .sort((a, b) => b.score - a.score);
  const eligible = ranked.map((r) => r.p),
    byId = new Map(eligible.map((p) => [p.id, p]));
  const lexical = ranked.filter((r) => r.score > 0).map((r) => ({ id: r.p.id, score: r.score })),
    semantic = useSemantic
      ? await semanticRank(
          query,
          idx.docs.map((d) => d.p),
          new Set(byId.keys()),
        )
      : { ranked: [], mode: "lexical-local-tutor" };
  const ordered = fuse(lexical, semantic.ranked).map((r) => ({
    p: byId.get(r.id)!,
    score: r.score,
  }));
  const out: Passage[] = [],
    counts = new Map<string, number>();
  const max = Math.min(10, Math.max(1, limit));
  for (const item of ordered) {
    if (out.length >= max) break;
    if ((counts.get(item.p.source) ?? 0) >= 3) continue;
    if (out.some((x) => x.source === item.p.source && x.locator === item.p.locator)) continue;
    out.push(item.p);
    counts.set(item.p.source, (counts.get(item.p.source) ?? 0) + 1);
  }
  for (const item of ordered) {
    if (out.length >= max) break;
    if (!out.some((x) => x.id === item.p.id)) out.push(item.p);
  }
  return { passages: out, mode: semantic.mode };
}
export async function retrieve(
  query: string,
  limit = 7,
  reviews: Record<string, SourceReview> = {},
) {
  return (await retrieveDetailed(query, limit, reviews)).passages;
}
