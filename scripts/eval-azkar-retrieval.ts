import { retrieveDetailed } from "../src/lib/data/azkar-knowledge";
const cases: [string, string[]][] = [
  ["How often must the internal halal audit be conducted under MHMS 2020?", ["mhms"]],
  ["Apakah kelayakan Eksekutif Halal menurut MHMS 2020?", ["mhms"]],
  ["What is the minimum frequency for JKHD meetings?", ["mhms"]],
  ["Bagaimana penentuan Halal Control Point berdasarkan MHMS?", ["mhms"]],
  ["How should a contaminated surface be cleansed using sertu?", ["sertu"]],
  ["Tatacara sertu najis mughallazah", ["sertu"]],
  ["Warehouse receiving segregation and traceability exercise", ["logistics"]],
  ["Bagaimana membangunkan manual IHCS untuk perniagaan kecil?", ["ihcs", "mhms"]],
  ["Preparing ingredient records for MyHALALINGREDIENTS", ["portal"]],
  ["Mock external audit preparation and opening meeting", ["external-audit"]],
  ["Recognised foreign halal certification bodies and import acceptance", ["international"]],
  ["Malaysia halal logistics standard MS 2400", ["standards", "logistics"]],
];
async function main() {
  for (const enabled of ["0", "1"]) {
    process.env.AZKAR_SEMANTIC = enabled;
    let hit = 0,
      rr = 0;
    const modes = new Set<string>();
    for (const [q, expected] of cases) {
      const r = await retrieveDetailed(q, 5);
      modes.add(r.mode);
      const i = r.passages.findIndex((p) => expected.includes(p.source));
      if (i >= 0) {
        hit++;
        rr += 1 / (i + 1);
      }
      console.log(
        JSON.stringify({
          mode: r.mode,
          query: q,
          rank: i < 0 ? null : i + 1,
          sources: r.passages.map((p) => p.source),
        }),
      );
    }
    console.log(
      JSON.stringify({
        semantic: enabled,
        cases: cases.length,
        sourceHitAt5: hit / cases.length,
        MRR: rr / cases.length,
        modes: [...modes],
      }),
    );
    if (enabled === "1" && !modes.has("hybrid-bge-m3"))
      throw Error("Semantic retrieval did not activate");
  }
}
main().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
