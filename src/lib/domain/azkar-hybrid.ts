export type Ranked = { id: string; score: number };
export function cosine(a: readonly number[], b: readonly number[]) {
  if (a.length !== b.length || !a.length) return -1;
  let x = 0,
    aa = 0,
    bb = 0;
  for (let i = 0; i < a.length; i++) {
    if (!Number.isFinite(a[i]) || !Number.isFinite(b[i])) return -1;
    x += a[i] * b[i];
    aa += a[i] * a[i];
    bb += b[i] * b[i];
  }
  return aa > 0 && bb > 0 ? x / Math.sqrt(aa * bb) : -1;
}
export function fuse(lexical: Ranked[], semantic: Ranked[], minSimilarity = 0.55) {
  const scores = new Map<string, number>();
  for (const [items, weight] of [
    [lexical, 1],
    [semantic.filter((s) => s.score >= minSimilarity), 1],
  ] as const) {
    items
      .slice(0, 60)
      .forEach((r, i) => scores.set(r.id, (scores.get(r.id) ?? 0) + weight / (60 + i + 1)));
  }
  return [...scores]
    .map(([id, score]) => ({ id, score }))
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
}
