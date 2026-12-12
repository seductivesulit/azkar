import assert from "node:assert/strict";
import { trainingReferenceUnits } from "../src/lib/domain/azkar-training-units";
const body =
  "===== PDF PAGE 1 =====\nFirst page of course text and learning content.\n===== PDF PAGE 2 =====\nSecond page of course text and learning content.\n===== PDF PAGE 3 =====\nThird page of course text and learning content.";
const sections = [
  { title: "Volume 1", page: 1 },
  { title: "Volume 2", page: 3 },
];
const units = trainingReferenceUnits(body, sections);
assert.equal(units.length, 3);
assert.equal(units[2].title, "Volume 2 · PDF page 3");
assert.equal(units[0].id, trainingReferenceUnits(body, sections)[0].id);
assert(trainingReferenceUnits("x".repeat(21000)).every((x) => x.content.length <= 10000));
console.log(
  "PASS page-preserving training units, volume navigation, stable IDs and bounded content",
);
