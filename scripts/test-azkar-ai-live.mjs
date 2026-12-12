import assert from "node:assert/strict";
const base = "http://127.0.0.1:3111";
const login = await fetch(base + "/api/auth/login", {
  method: "POST",
  headers: { "Content-Type": "application/json", origin: base },
  body: JSON.stringify({ email: "demo-admin@demo.azkar.local", password: "Demo!2026" }),
});
assert.equal(login.status, 200, "Demo login");
const cookie = login.headers.getSetCookie()[0].split(";")[0];
const request = async (persona, question, confirmExternal = true) =>
  fetch(base + "/api/azkar/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json", origin: base, cookie },
    body: JSON.stringify({
      persona,
      question,
      language: "en",
      difficulty: "intermediate",
      confirmExternal,
    }),
  });
assert.equal(
  (
    await fetch(base + "/api/azkar/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json", origin: base },
      body: "{}",
    })
  ).status,
  401,
);
assert.equal(
  (await request("knowledge", "Explain traceability in halal warehousing", false)).status,
  400,
);
const chosen = process.argv[2];
for (const persona of chosen ? [chosen] : ["knowledge", "compliance", "auditor"]) {
  const r = await request(
    persona,
    "What evidence should be reviewed for halal logistics warehouse traceability and segregation under MHMS and MS 2400?",
  );
  const data = await r.json();
  if (!r.ok) {
    console.log("FAIL", persona, r.status, data.error);
    process.exitCode = 1;
    continue;
  }
  assert(data.answer.length > 20);
  assert(data.structured?.title && data.structured?.summary);
  assert(Array.isArray(data.structured.sections));
  assert(data.sources.length > 0);
  assert(data.model);
  console.log(
    "PASS",
    persona,
    "model=" + data.model,
    "sources=" + data.sources.length,
    "answerChars=" + data.answer.length,
    "tokens=" + JSON.stringify(data.usage),
  );
}
