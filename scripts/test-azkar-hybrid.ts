import assert from "node:assert/strict";
import { cosine, fuse } from "../src/lib/domain/azkar-hybrid";
assert.equal(cosine([1, 0], [1, 0]), 1);
assert.equal(cosine([1, 0], [0, 1]), 0);
assert.equal(cosine([1], [NaN]), -1);
assert.equal(cosine([1], [1, 2]), -1);
const ranks = fuse(
  [
    { id: "lexical", score: 8 },
    { id: "both", score: 6 },
  ],
  [
    { id: "semantic", score: 0.9 },
    { id: "both", score: 0.8 },
    { id: "noise", score: 0.1 },
  ],
);
assert.equal(ranks[0].id, "both");
assert(ranks.some((x) => x.id === "semantic"));
assert(!ranks.some((x) => x.id === "noise"));
console.log("PASS hybrid fusion, vector bounds and irrelevant candidate exclusion");
