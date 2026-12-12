import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { cosine, type Ranked } from "@/lib/domain/azkar-hybrid";
type Passage = {
  id: string;
  sha256: string;
  title: string;
  locator: string;
  text: string;
  reviewStatus: string;
  kind: string;
  source: string;
};
type VectorIndex = {
  schema: 1;
  model: string;
  modelDigest: string;
  corpus: string;
  dimensions: number;
  entries: { id: string; vector: number[] }[];
};
const base = "http://127.0.0.1:11434",
  model = "bge-m3:latest",
  dir = () => process.env.AZKAR_KNOWLEDGE_DIR || path.join(process.cwd(), "knowledge", "azkar"),
  file = () => path.join(dir(), "semantic-index.json");
const fingerprint = (p: Passage[]) =>
  createHash("sha256")
    .update(JSON.stringify(p.map((x) => [x.id, x.sha256, x.title, x.locator, x.text])))
    .digest("hex");
async function modelDigest() {
  const r = await fetch(base + "/api/tags", {
    signal: AbortSignal.timeout(2000),
    cache: "no-store",
  });
  if (!r.ok) throw Error("Local embedding service unavailable");
  const data = await r.json();
  const x = data.models?.find((m: { name: string; digest: string }) => m.name === model);
  if (!x || typeof x.digest !== "string") throw Error("Local multilingual model not installed");
  return x.digest;
}
async function embed(input: string[], timeout = 30000) {
  const r = await fetch(base + "/api/embed", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ model, input, truncate: false }),
    signal: AbortSignal.timeout(timeout),
    cache: "no-store",
  });
  if (!r.ok) throw Error("Local embedding request failed");
  const x = await r.json();
  if (
    !Array.isArray(x.embeddings) ||
    x.embeddings.length !== input.length ||
    !x.embeddings.every(
      (v: unknown) =>
        Array.isArray(v) &&
        v.length >= 32 &&
        v.length <= 4096 &&
        v.every((n) => typeof n === "number" && Number.isFinite(n)),
    )
  )
    throw Error("Invalid embedding response");
  return x.embeddings as number[][];
}
let cached: VectorIndex | undefined;
export async function buildSemanticIndex(
  passages: Passage[],
  reuse?: { dir: string; passages: Passage[] },
) {
  if (!passages.length || passages.length > 20000) throw Error("Unsupported corpus size");
  const digest = await modelDigest(),
    entries: VectorIndex["entries"] = [];
  const key = (p: Passage) => fingerprint([p]);
  const saved = new Map<string, number[]>();
  if (reuse) {
    try {
      const oldPath = path.join(reuse.dir, "semantic-index.json");
      if ((await fs.stat(oldPath)).size > 256 * 1024 * 1024) throw Error("Reuse index too large");
      const old = JSON.parse(await fs.readFile(oldPath, "utf8")) as VectorIndex;
      if (
        old.schema !== 1 ||
        old.model !== model ||
        old.modelDigest !== digest ||
        old.corpus !== fingerprint(reuse.passages) ||
        old.entries.length !== reuse.passages.length ||
        !Number.isInteger(old.dimensions) ||
        old.dimensions < 32 ||
        old.dimensions > 4096
      )
        throw Error("Reuse index mismatch");
      const byId = new Map(old.entries.map((e) => [e.id, e.vector]));
      if (byId.size !== reuse.passages.length) throw Error("Duplicate vectors");
      for (const p of reuse.passages) {
        const v = byId.get(p.id);
        if (!Array.isArray(v) || v.length !== old.dimensions || !v.every(Number.isFinite))
          throw Error("Invalid cached vector");
        saved.set(key(p), v);
      }
    } catch {
      saved.clear();
    }
  }
  let reused = 0;
  for (let i = 0; i < passages.length; i += 16) {
    const group = passages.slice(i, i + 16),
      missing = group.filter((p) => !saved.has(key(p))),
      vectors = missing.length
        ? await embed(
            missing.map((p) => p.title + "\n" + p.locator + "\n" + p.text),
            120000,
          )
        : [];
    let j = 0;
    for (const p of group) {
      const v = saved.get(key(p));
      if (v) reused++;
      entries.push({ id: p.id, vector: v ?? vectors[j++] });
    }
    if (i % 128 === 0)
      console.log(
        "Indexed",
        Math.min(i + 16, passages.length),
        "/",
        passages.length,
        "reused",
        reused,
      );
  }
  if ((await modelDigest()) !== digest) throw Error("Embedding model changed during index build");
  const dimensions = entries[0].vector.length;
  if (entries.some((e) => e.vector.length !== dimensions))
    throw Error("Embedding dimension mismatch");
  const index: VectorIndex = {
    schema: 1,
    model,
    modelDigest: digest,
    corpus: fingerprint(passages),
    dimensions,
    entries,
  };
  const temp = file() + ".tmp";
  await fs.writeFile(temp, JSON.stringify(index));
  await fs.rename(temp, file());
  cached = index;
  return {
    passages: entries.length,
    dimensions,
    model,
    digest,
    reused,
    newEmbeddings: entries.length - reused,
  };
}
export async function semanticRank(
  query: string,
  all: Passage[],
  allowed: Set<string>,
): Promise<{ ranked: Ranked[]; mode: string }> {
  if (process.env.AZKAR_SEMANTIC !== "1") return { ranked: [], mode: "lexical-disabled-semantic" };
  try {
    const corpus = fingerprint(all),
      digest = await modelDigest();
    if (!cached || cached.corpus !== corpus || cached.modelDigest !== digest) {
      const stat = await fs.stat(file());
      if (stat.size > 256 * 1024 * 1024) throw Error("Index too large");
      cached = JSON.parse(await fs.readFile(file(), "utf8")) as VectorIndex;
    }
    if (
      cached.schema !== 1 ||
      cached.model !== model ||
      cached.modelDigest !== digest ||
      cached.corpus !== corpus ||
      !Array.isArray(cached.entries) ||
      cached.entries.length !== all.length
    )
      throw Error("Stale semantic index");
    const [q] = await embed([query.slice(0, 5000)], 10000);
    if (q.length !== cached.dimensions) throw Error("Dimension mismatch");
    return {
      ranked: cached.entries
        .filter((e) => allowed.has(e.id))
        .map((e) => ({ id: e.id, score: cosine(q, e.vector) }))
        .filter((e) => e.score >= 0.55)
        .sort((a, b) => b.score - a.score)
        .slice(0, 60),
      mode: "hybrid-bge-m3",
    };
  } catch {
    return { ranked: [], mode: "lexical-semantic-unavailable" };
  }
}
