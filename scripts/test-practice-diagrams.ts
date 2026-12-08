import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { lessons, lessonView } from "../src/lib/domain/academy-v2-practice";
const manifest = JSON.parse(readFileSync("docs/v2/MULTIMEDIA_ASSET_REGISTER.json", "utf8"));
assert.equal(manifest.assets.length, lessons.length);
const hashes = new Set<string>();
for (const l of lessons) {
  const v = lessonView(l.id)!;
  assert(v.diagram?.alt && v.diagram.caption);
  const a = manifest.assets.find((x: { lessonId: string }) => x.lessonId === l.id);
  assert.equal(a.path, v.diagram.path);
  const bytes = readFileSync("public" + a.path);
  const text = bytes.toString("utf8");
  assert(
    text.includes("<svg") &&
      text.includes("<title") &&
      text.includes("<desc") &&
      !/<script|<foreignObject|onload=/i.test(text) &&
      !text.replace("http://www.w3.org/2000/svg", "").includes("http://") &&
      !text.includes("https://"),
  );
  assert(bytes.length < 100000);
  hashes.add(createHash("sha256").update(bytes).digest("hex"));
}
assert.equal(hashes.size, lessons.length);
console.log("PASS five distinct accessible original SVG assets with lesson references");
