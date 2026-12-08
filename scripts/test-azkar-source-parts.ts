import assert from "node:assert/strict";
import { sourceParts, sourcePartForLine, citationLine } from "../src/lib/domain/azkar-source-parts";
const x = sourceParts(
  "intro\r\n===== PDF PAGE 1 =====\r\nfirst\r\n===== PDF PAGE 2 =====\r\nsecond",
);
assert.equal(x.length, 3);
assert.equal(sourcePartForLine(x, 5), 2);
assert(x[2].content.includes("second"));
assert.equal(citationLine("PDF PAGE 2 / lines 5–6"), 5);
assert.equal(citationLine("unknown"), null);
assert(sourceParts("a".repeat(25), 10).every((p) => p.content.length <= 10));
console.log("PASS source page and line anchors, CRLF and oversized lines");
