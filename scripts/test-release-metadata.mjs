import assert from "node:assert/strict";
import { releaseMetadata } from "./release-metadata.mjs";
const v = {
  version: "3.0.0",
  commit: "a".repeat(40),
  buildId: "12345678-1234-1234-1234-123456789012",
  builtAt: "2026-12-08T00:00:00Z",
  schemaDigest: "b".repeat(64),
  sourceVerified: true,
};
assert.deepEqual(releaseMetadata({ ...v, secret: "not exposed" }), v);
for (const bad of [
  { commit: "secret" },
  { schemaDigest: "abc" },
  { buildId: "bad" },
  { version: "other" },
  { builtAt: "invalid" },
])
  assert.throws(() => releaseMetadata({ ...v, ...bad }));
console.log("PASS release identity format and secret exclusion");
