import assert from "node:assert/strict";
const base = "http://127.0.0.1:3262";
let cookie = "";
async function req(url, init = {}) {
  const r = await fetch(base + url, {
    redirect: "manual",
    ...init,
    headers: { origin: base, ...init.headers, ...(cookie ? { cookie } : {}) },
  });
  const c = r.headers.getSetCookie?.()[0];
  if (c) cookie = c.split(";")[0];
  return r;
}
const post = (url, body) =>
  req(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
const ep = "/api/azkar/ai/evaluation";
const fixture = {
  fixtureId: "synthetic-tutor",
  provider: "groq",
  confirmExternal: true,
  advanced: false,
};
assert.equal((await req("/api/health")).status, 200);
assert.equal((await post(ep, fixture)).status, 401);
assert.equal(
  (await post("/api/auth/login", { email: "demo-admin@demo.azkar.local", password: "Demo!2026" }))
    .status,
  200,
);
assert.equal((await post(ep, { ...fixture, confirmExternal: false })).status, 400);
assert.equal((await post(ep, { ...fixture, question: "arbitrary text" })).status, 400);
assert.equal((await post(ep, { ...fixture, fixtureId: "unauthorized" })).status, 400);
const page = await req("/intelligence");
assert.equal(page.status, 200);
const html = await page.text();
assert(
  html.includes("AI provider and agentic qualification laboratory") &&
    html.includes("Laboratory Evidence") &&
    html.includes("Traceability / Recall"),
);
console.log("PASS deployed auth, fixture boundary, specialist UI");
for (const x of [
  { ...fixture, provider: "groq" },
  { ...fixture, provider: "nvidia", fixtureId: "synthetic-synthesis", advanced: true },
  { ...fixture, provider: "ollama", fixtureId: "synthetic-embedding" },
  { ...fixture, provider: "cloudflare" },
  { ...fixture, provider: "openrouter" },
]) {
  const r = await post(ep, x),
    v = await r.json();
  console.log(
    JSON.stringify({
      provider: x.provider,
      fixture: x.fixtureId,
      advanced: x.advanced,
      http: r.status,
      status: v.status,
      model: v.model ?? null,
      kind: v.kind ?? null,
      reason: v.reason ?? null,
      dimensions: v.dimensions ?? null,
    }),
  );
}
const r = await post("/api/azkar/ai", {
  persona: "logistics",
  question: "Explain warehouse segregation traceability",
  language: "en",
  difficulty: "beginner",
  confirmProcessing: true,
});
const v = await r.json();
assert.equal(r.status, 200);
assert(v.sources?.length > 0);
assert(v.structured.sections.every((s) => s.references.length > 0));
console.log(
  JSON.stringify({
    operationalRetrieval: "passed",
    sources: v.sources.length,
    model: v.model,
    retrievalMode: v.retrievalMode,
  }),
);
