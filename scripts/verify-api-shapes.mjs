import assert from "node:assert/strict";
const base = new URL(process.env.AZKAR_BASE_URL ?? "http://127.0.0.1:3111");
if (!["127.0.0.1", "localhost", "[::1]"].includes(base.hostname))
  throw new Error("Local fixture only");
const health = await fetch(new URL("/api/health", base));
assert.equal(health.status, 200);
const body = await health.json();
assert.equal(body.status, "ok");
assert.equal(body.service, "azkar-web");
assert.equal(typeof body.time, "string");
assert.equal(typeof body.release, "object");
assert.equal(typeof body.databaseMigrationVersion, "string");
const response = await fetch(new URL("/api/azkar/ai", base), {
  method: "POST",
  redirect: "manual",
  headers: { "Content-Type": "application/json" },
  body: "{}",
});
assert.equal(response.status, 401);
console.log("PASS first-party health contract and anonymous AI authorization");
