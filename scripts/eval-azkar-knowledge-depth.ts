import assert from "node:assert/strict";
import { retrieveDetailed, sources } from "../src/lib/data/azkar-knowledge";
async function main() {
  const items = await sources(),
    playbooks = items.filter((s) => s.id.startsWith("local-study-ms"));
  assert.equal(playbooks.length, 17);
  const tests = [
    ["MS 1500 Food implementation playbook", "local-study-ms1500"],
    ["MS 2400-1 transportation implementation", "local-study-ms2400-1"],
    ["MS 2400-2 warehousing implementation", "local-study-ms2400-2"],
    ["MS 2400-3 retailing implementation", "local-study-ms2400-3"],
    ["MS 2634 cosmetics implementation", "local-study-ms2634"],
    ["MS 2424 pharmaceuticals implementation", "local-study-ms2424"],
    ["MS 2636 medical devices implementation", "local-study-ms2636"],
    ["MS 2738 consumer goods implementation", "local-study-ms2738"],
    ["MS 2809 chemometric authentication implementation", "local-study-ms2809"],
    ["MS 2691 Halal profession implementation", "local-study-ms2691"],
  ];
  let hits = 0,
    mrr = 0;
  for (const [q, id] of tests) {
    const r = await retrieveDetailed(q, 10);
    assert.equal(r.mode, "hybrid-bge-m3");
    const rank = r.passages.findIndex((p) => p.source === id) + 1;
    if (rank) {
      hits++;
      mrr += 1 / rank;
    }
    console.log(JSON.stringify({ q, id, rank: rank || null }));
    const filtered = await retrieveDetailed(q, 10, {}, (p) => p.source === id);
    assert(filtered.passages.length > 0 && filtered.passages.every((p) => p.source === id));
  }
  console.log(
    JSON.stringify({
      cases: tests.length,
      hits,
      mrr: mrr / tests.length,
      sourceCount: items.length,
    }),
  );
  assert(hits >= 8, "Targeted benchmark below 80% hit rate");
}
main().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
