import assert from "node:assert/strict";
import { retrieveDetailed, sources } from "../src/lib/data/azkar-knowledge";
async function main() {
  const items = await sources();
  assert(items.some((s) => s.id === "bph-announcement-index"));
  const cases = [
    [
      "PEK_1-2020_HCA_Perjanjian-Pensijilan-Halal_dan-Panduan",
      "circular-pek-1-2020-hca-perjanjian-pensijilan-halal-dan-panduan",
    ],
    ["PEK_2-2020_Perlaksanaan-MPPHM-2020", "circular-pek-2-2020-perlaksanaan-mpphm-2020"],
    ["BPH announcement discovery index whitelist ISPHM", "bph-announcement-index"],
    ["Al-Barakah certification preparation guide", "web-reference-albarakah"],
  ];
  for (const [q, id] of cases) {
    const r = await retrieveDetailed(q, 10);
    assert.equal(r.mode, "hybrid-bge-m3");
    assert(
      r.passages.some((p) => p.source === id),
      id,
    );
    console.log(
      JSON.stringify({
        query: q,
        source: id,
        rank: r.passages.findIndex((p) => p.source === id) + 1,
        mode: r.mode,
      }),
    );
  }
}
main().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
