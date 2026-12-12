import assert from "node:assert/strict";
import { fiqhReferences, findFiqhReferences } from "../src/lib/domain/azkar-fiqh-reference";
assert.equal(new Set(fiqhReferences.map((x) => x.id)).size, fiqhReferences.length);
assert(findFiqhReferences("gelatin").some((x) => x.id === "gelatin"));
assert(findFiqhReferences("gazette").some((x) => x.id === "wp-register"));
assert(findFiqhReferences("alcohol").length >= 2);
assert(
  fiqhReferences.every(
    (x) => new URL(x.url).protocol === "https:" && x.kind && x.jurisdiction && x.locator,
  ),
);
console.log("Fiqh source register checks passed");
