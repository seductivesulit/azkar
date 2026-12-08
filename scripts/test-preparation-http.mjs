import assert from "node:assert/strict";
import { mkdtempSync, rmSync, copyFileSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import JSZip from "jszip";
import { createHash, randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";

const temp = mkdtempSync(path.join(tmpdir(), "azkar-prep-test-"));
const pg = process.env.AZKAR_DB_PROVIDER === "postgresql";
const db = path.join(temp, "test.db");
let fixtureUrl;
if (pg) {
  const u = new URL(process.env.DATABASE_URL || "");
  if (
    process.env.CI !== "true" ||
    process.env.AZKAR_POSTGRES_TEST !== "1" ||
    !["localhost", "127.0.0.1"].includes(u.hostname) ||
    u.pathname !== "/azkar_ci"
  )
    throw Error("PostgreSQL HTTP acceptance requires isolated localhost CI database azkar_ci");
  fixtureUrl = u.toString();
} else {
  copyFileSync(path.resolve(process.env.AZKAR_TEST_FIXTURE_DB || "prisma/dev.db"), db);
  fixtureUrl = "file:" + db.replaceAll("\\", "/");
}
const knowledge = path.join(temp, "knowledge");
mkdirSync(knowledge);
const fixture =
  "# UNIT 1 - Test training\nSynthetic receiving control exercise.\n# UNIT 2 - Evidence review\nSynthetic traceability scenario.";
writeFileSync(path.join(knowledge, "fixture.txt"), fixture);
writeFileSync(
  path.join(knowledge, "manifest.json"),
  JSON.stringify([
    {
      id: "fixture",
      title: "Synthetic training",
      file: "fixture.txt",
      kind: "training",
      url: "",
      sha256: createHash("sha256").update(fixture).digest("hex"),
      bytes: Buffer.byteLength(fixture),
      reviewStatus: "test",
      ingestedAt: "2026-01-01",
    },
  ]),
);
const fixturePrisma = new PrismaClient({ datasourceUrl: fixtureUrl });
const adminFixture = await fixturePrisma.users.findUnique({
  where: { email: "demo-admin@demo.azkar.local" },
  select: { id: true, organizationId: true },
});
const auditorFixture = await fixturePrisma.users.findUnique({
  where: { email: "demo-auditor@demo.azkar.local" },
  select: { id: true, organizationId: true },
});
assert(
  adminFixture?.organizationId && adminFixture.organizationId === auditorFixture?.organizationId,
);
const fixtureDocument = await fixturePrisma.documents.create({
  data: {
    organizationId: adminFixture.organizationId,
    name: "SYNTHETIC TEST EVIDENCE",
    fileUrl: "https://example.test/synthetic.pdf",
    isTemplate: false,
    approvalStatus: "APPROVED",
    approvedAt: new Date(),
  },
});
await fixturePrisma.$disconnect();
const sourceRoot = path.join(temp, "original-sources");
mkdirSync(path.join(sourceRoot, "FHCB"), { recursive: true });
const originalBytes = Buffer.from("Synthetic original reference only"),
  originalHash = createHash("sha256").update(originalBytes).digest("hex");
writeFileSync(path.join(sourceRoot, "FHCB", "fixture.pdf"), originalBytes);
writeFileSync(
  path.join(knowledge, "import-report.json"),
  JSON.stringify({
    files: 1,
    unique: 1,
    inventory: [{ source: "FHCB/fixture.pdf", sha256: originalHash, bytes: originalBytes.length }],
    results: [],
  }),
);
const port = 3219,
  base = "http://127.0.0.1:" + port;
const child = spawn(
  process.execPath,
  [path.resolve("node_modules/next/dist/bin/next"), "start", "-H", "127.0.0.1", "-p", String(port)],
  {
    env: {
      ...process.env,
      DATABASE_URL: fixtureUrl,
      NODE_ENV: "production",
      AZKAR_KNOWLEDGE_DIR: knowledge,
      AZKAR_SEMANTIC: "0",
      AZKAR_SOURCE_ROOT: sourceRoot,
      AZKAR_SOURCE_REVIEW_ORGS: adminFixture.organizationId,
      AZKAR_PUBLIC_REFERENCES: "1",
      AZKAR_AI_PROVIDER: "retrieval",
      AZKAR_ENABLE_GROQ: "0",
      GROQ_API_KEY: "",
    },
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  },
);
let log = "";
child.stdout.on("data", (b) => (log += b));
child.stderr.on("data", (b) => (log += b));
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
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
async function login(email) {
  cookie = "";
  const r = await req("/api/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password: "Demo!2026" }),
  });
  assert.equal(r.status, 200, "demo login");
}
try {
  let ready = false;
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(base + "/api/health")).ok) {
        ready = true;
        break;
      }
    } catch {}
    await pause(500);
  }
  assert(ready, "Test server unavailable: " + log);
  assert.equal((await req("/api/preparation?mode=practice")).status, 401);
  assert.equal((await req("/api/preparation/export?mode=practice&format=zip")).status, 401);
  assert.equal((await req("/api/azkar/source-content?id=fixture")).status, 401);
  assert.equal(
    (
      await req("/api/azkar/knowledge-search", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ query: "receiving control" }),
      })
    ).status,
    401,
  );
  assert.equal((await req("/api/azkar/source-inventory")).status, 401);
  assert.equal((await req("/api/azkar/source-original?sha256=" + originalHash)).status, 401);
  for (const file of [
    "/brand/azkar-original.webp",
    "/brand/azkar-icon.png",
    "/favicon.ico",
    "/apple-icon.png",
  ]) {
    const asset = await req(file);
    assert.equal(asset.status, 200, file);
    assert(asset.headers.get("content-type")?.startsWith("image/"), file);
    assert((await asset.arrayBuffer()).byteLength > 100, file);
  }
  assert((await req("/").then((r) => r.text())).includes("Global Halal Supply Chain Limited HK"));
  assert.equal(
    (
      await req("/api/azkar/public-references", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          provider: "food",
          query: "3017620422003",
          language: "en",
          confirmPublic: true,
        }),
      })
    ).status,
    401,
  );
  await login("demo-admin@demo.azkar.local");
  const lookup = async (body, headers = {}) =>
    req("/api/azkar/public-references", {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify(body),
    });
  const sample = { provider: "food", query: "3017620422003", language: "en", confirmPublic: true };
  assert.equal((await lookup({ ...sample, confirmPublic: false })).status, 400);
  assert.equal((await lookup({ ...sample, query: "https://example.com" })).status, 400);
  assert.equal((await lookup(sample, { origin: "https://invalid.example" })).status, 403);
  const lab = await req("/public-references");
  assert.equal(lab.status, 200);
  const labHtml = await lab.text();
  assert(
    labHtml.includes("Public Reference Laboratory") &&
      labHtml.includes("Fiqh, fatwa and Shariah reference desk") &&
      labHtml.includes("Ingredient and processing-aid intelligence"),
  );
  const grounded = await req("/api/azkar/ai", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      persona: "knowledge",
      question: "receiving control traceability",
      language: "en",
      difficulty: "beginner",
      confirmExternal: true,
    }),
  });
  assert.equal(grounded.status, 200, await grounded.clone().text());
  const answer = await grounded.json();
  assert.equal(answer.model, null);
  assert(answer.sources.some((s) => s.source === "fixture"));
  assert.equal(answer.structured.title, "Local source excerpts");
  if (process.env.AZKAR_LIVE_PUBLIC_TEST === "1") {
    for (const [provider, query, language] of [
      ["quran-catalogue", "en", "en"],
      ["quran-verse", "english_saheeh:5:3", "en"],
      ["hadith", "4560", "ms"],
      ["food", "3017620422003", "en"],
      ["compound", "citric acid", "en"],
    ]) {
      const result = await lookup({ provider, query, language, confirmPublic: true });
      assert.equal(result.status, 200, await result.clone().text());
      assert((await result.json()).sourceUrl.startsWith("https://"));
    }
    // Separate minute quota: an administrator opts into this local-only live smoke run.
    console.log("PASS five live public lookups through authenticated AZKAR API");
  }
  console.log(
    "PASS public reference page, consent, origin, input and anonymous authorization; local AI fallback",
  );
  const institution = await req("/institutional-governance");
  assert.equal(institution.status, 200);
  const institutionHtml = await institution.text();
  assert(
    institutionHtml.includes("Perak Halal Corporation") &&
      institutionHtml.includes("Institutional"),
  );
  const localizedDashboard = await req("/dashboard").then((r) => r.text());
  assert(
    !/Audit interne halal non enregistr|NCR en retard|Réunions JKHD insuffisantes|L'action corrective dépasse/.test(
      localizedDashboard,
    ),
    "French leaked into English dashboard",
  );
  const localizedAlerts = await req("/api/alerts").then((r) => r.json());
  assert(
    !/NCR en retard|Réunions JKHD insuffisantes|L'action corrective dépasse/.test(
      JSON.stringify(localizedAlerts),
    ),
    "French leaked into alert API",
  );
  console.log("PASS English dashboard and alert API localization");
  for (const href of [
    "/command-centre",
    "/dashboard",
    "/notifications",
    "/forecast",
    "/alerts",
    "/regulatory",
    "/knowledge",
    "/public-references",
    "/clauses",
    "/academy",
    "/curriculum",
    "/intelligence",
    "/preparation",
    "/simulator",
    "/evidence-review",
    "/controlled-documents",
    "/team-compliance",
    "/audits",
    "/has/policy",
    "/has",
    "/certificates",
    "/products",
    "/suppliers",
    "/raw-materials",
    "/traceability",
    "/documents",
    "/personnel",
    "/calendar",
    "/help",
    "/settings",
  ]) {
    assert.equal((await req(href)).status, 200, href);
  }
  const sourcePart = await req("/api/azkar/source-content?id=fixture").then((r) => r.json());
  assert(sourcePart.content.includes("Synthetic receiving control"));
  assert.equal((await req("/api/azkar/source-content?id=../manifest")).status, 404);
  assert.equal((await req("/api/azkar/source-content?id=fixture&part=-1")).status, 400);
  assert.equal((await req("/api/azkar/source-inventory")).status, 200);
  const downloaded = await req("/api/azkar/source-original?sha256=" + originalHash);
  assert.equal(downloaded.status, 200);
  assert(Buffer.from(await downloaded.arrayBuffer()).equals(originalBytes));
  assert.equal((await req("/api/azkar/source-original?sha256=" + "0".repeat(64))).status, 404);
  writeFileSync(path.join(sourceRoot, "FHCB", "fixture.pdf"), "changed source");
  assert.equal((await req("/api/azkar/source-original?sha256=" + originalHash)).status, 404);
  writeFileSync(path.join(sourceRoot, "FHCB", "fixture.pdf"), originalBytes);
  await login("demo-auditor@demo.azkar.local");
  assert.equal((await req("/api/azkar/source-original?sha256=" + originalHash)).status, 403);
  await login("demo-admin@demo.azkar.local");
  console.log(
    "PASS 30 navigation destinations, original brand assets, source reader and inventory authorization",
  );
  const originalManifest = readFileSync(path.join(knowledge, "manifest.json"), "utf8");
  const restricted =
    "Confidential synthetic reference for access-control testing: receiving control and restricted material.";
  writeFileSync(path.join(knowledge, "restricted-test.txt"), restricted);
  writeFileSync(
    path.join(knowledge, "manifest.json"),
    JSON.stringify([
      ...JSON.parse(originalManifest),
      {
        id: "restricted-test",
        title: "Synthetic restricted receiving control",
        file: "restricted-test.txt",
        kind: "standard-review",
        url: "",
        sha256: createHash("sha256").update(restricted).digest("hex"),
        bytes: Buffer.byteLength(restricted),
        reviewStatus: "test",
        ingestedAt: "2026-01-01",
      },
    ]),
  );
  const search = async (body, headers = {}) =>
    req("/api/azkar/knowledge-search", {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify(body),
    });
  assert.equal(
    (await search({ query: "receiving control" }, { origin: "https://invalid.example" })).status,
    403,
  );
  assert.equal((await search({ query: "x" })).status, 400);
  assert.equal((await search({ query: "receiving control", kind: "invalid" })).status, 400);
  const allowedSearch = await search({ query: "receiving control", kind: "standard-review" });
  assert.equal(allowedSearch.status, 200);
  assert((await allowedSearch.json()).results.some((p) => p.source === "restricted-test"));
  const citation = await req("/api/azkar/source-content?id=fixture&line=4");
  assert.equal(citation.status, 200);
  assert((await citation.json()).content.includes("Synthetic traceability scenario"));
  assert.equal((await req("/api/azkar/source-content?id=fixture&line=-1")).status, 400);
  await login("demo-auditor@demo.azkar.local");
  const auditorSearch = await search({
    query: "receiving control",
    kind: "standard-review",
    sourceId: "restricted-test",
  });
  assert.equal(auditorSearch.status, 200);
  assert.equal((await auditorSearch.json()).results.length, 0);
  assert.equal((await req("/api/azkar/source-content?id=restricted-test")).status, 403);
  await login("demo-admin@demo.azkar.local");
  writeFileSync(path.join(knowledge, "manifest.json"), originalManifest);
  console.log(
    "PASS authenticated local search, category validation, citation reader and pre-ranking access isolation",
  );
  assert.equal((await req("/preparation")).status, 200);
  let r = await req("/api/preparation?mode=practice");
  assert.equal(r.status, 200);
  const w = await r.json();
  w.applicant = "SYNTHETIC TEST " + Date.now();
  r = await req("/api/preparation?mode=practice", {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(w),
  });
  assert.equal(r.status, 200, await r.clone().text());
  const saved = await r.json();
  assert.equal(saved.revision, w.revision + 1);
  assert.equal(
    (
      await req("/api/preparation?mode=practice", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(w),
      })
    ).status,
    409,
  );
  r = await req("/api/preparation?mode=application");
  assert.notEqual((await r.json()).applicant, w.applicant);
  const form = new FormData();
  form.append("requirementId", "1");
  form.append(
    "file",
    new Blob(["%PDF-1.4\nSynthetic fixture only\n%%EOF"], { type: "application/pdf" }),
    "test.pdf",
  );
  r = await req("/api/preparation/evidence?mode=practice", { method: "POST", body: form });
  assert.equal(r.status, 201, await r.clone().text());
  const evidence = await r.json();
  assert.equal(
    (await req("/api/preparation/evidence?mode=application").then((x) => x.json())).some(
      (x) => x.id === evidence.id,
    ),
    false,
  );
  for (const f of ["docx", "xlsx", "pdf", "zip"]) {
    r = await req("/api/preparation/export?mode=practice&format=" + f);
    assert.equal(r.status, 200, await r.clone().text());
    const bytes = Buffer.from(await r.arrayBuffer());
    assert(bytes.length > 100);
    if (f === "zip") {
      const zip = await JSZip.loadAsync(bytes);
      assert(Object.keys(zip.files).some((k) => k.includes(evidence.id)));
      const man = JSON.parse(await zip.file("manifest.json").async("string"));
      assert.equal(man.mode, "practice");
    }
    console.log("PASS HTTP " + f);
  }
  assert(
    (await req("/api/preparation?mode=practice&history=1").then((x) => x.json())).some(
      (h) => h.revision === saved.revision,
    ),
  );
  const cr = await req("/api/preparation/cases?mode=application", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title: "Logistics assessment" }),
  });
  assert.equal(cr.status, 201, await cr.clone().text());
  const named = await cr.json();
  const caseQuery = "mode=application&case=" + named.id;
  assert(
    (await req("/api/preparation/cases?mode=application").then((x) => x.json())).some(
      (c) => c.id === named.id,
    ),
  );
  const cw = await req("/api/preparation?" + caseQuery).then((x) => x.json());
  assert.equal(cw.revision, 0);
  cw.scheme = "logistics";
  cw.applicant = "CASE TEST";
  cw.journey.picName = "Case PIC";
  cw.journey.picEmail = "pic@example.test";
  cw.journey.industrySize = "Small";
  cw.journey.milestones.assessment = {
    status: "completed",
    date: "2026-12-05",
    reference: "Test ref",
    notes: "",
  };
  r = await req("/api/preparation?" + caseQuery, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(cw),
  });
  assert.equal(r.status, 200, await r.clone().text());
  assert.equal(
    (await req("/api/preparation?" + caseQuery).then((x) => x.json())).applicant,
    "CASE TEST",
  );
  assert.notEqual(
    (await req("/api/preparation?mode=application").then((x) => x.json())).applicant,
    "CASE TEST",
  );
  assert.equal((await req("/api/preparation?mode=practice&case=" + named.id)).status, 404);
  const caseForm = new FormData();
  caseForm.append("requirementId", "AZ-logistics-1");
  caseForm.append(
    "file",
    new Blob(["%PDF-1.4\nFixture only\n%%EOF"], { type: "application/pdf" }),
    "case.pdf",
  );
  r = await req("/api/preparation/evidence?" + caseQuery, { method: "POST", body: caseForm });
  assert.equal(r.status, 201, await r.clone().text());
  const caseFile = await r.json();
  assert.equal(
    (await req("/api/preparation/evidence?mode=application").then((x) => x.json())).some(
      (x) => x.id === caseFile.id,
    ),
    false,
  );
  const cz = await req("/api/preparation/export?" + caseQuery + "&format=zip");
  assert.equal(cz.status, 200, await cz.clone().text());
  const czip = await JSZip.loadAsync(await cz.arrayBuffer());
  assert(Object.keys(czip.files).some((k) => k.includes(caseFile.id)));
  assert(!Object.keys(czip.files).some((k) => k.includes(evidence.id)));
  assert((cz.headers.get("content-disposition") || "").includes("AZKAR"));
  assert.equal((await req("/academy")).status, 200);
  assert.equal((await req("/command-centre")).status, 200);
  const courses = await req("/api/azkar/learning").then((r) => r.json());
  assert.equal(courses.length, 1);
  assert.equal(courses[0].units, 2);
  const lesson = await req("/api/azkar/learning?course=fixture").then((r) => r.json());
  assert.equal(lesson.units.length, 2);
  r = await req("/api/azkar/learning", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ courseId: "fixture", unitId: lesson.units[0].id, completed: true }),
  });
  assert.equal(r.status, 200);
  assert.equal((await req("/api/azkar/learning").then((r) => r.json()))[0].completed, 1);
  const command = await req("/api/azkar/command").then((r) => r.json());
  assert(command.cases.some((c) => c.id === named.id));
  r = await req("/api/azkar/command", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title: "Synthetic follow-up", dueDate: "2026-12-31", priority: "high" }),
  });
  assert.equal(r.status, 201, await r.clone().text());
  const task = await r.json();
  r = await req("/api/azkar/command", {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ id: task.id, status: "done" }),
  });
  assert.equal(r.status, 200);
  assert(
    (await req("/api/azkar/command").then((r) => r.json())).tasks.some(
      (t) => t.id === task.id && t.status === "done",
    ),
  );
  for (const f of ["docx", "xlsx", "pdf"]) {
    r = await req("/api/preparation/export?" + caseQuery + "&template=application&format=" + f);
    assert.equal(r.status, 200, await r.clone().text());
    assert((await r.arrayBuffer()).byteLength > 100);
  }
  assert(czip.file("document-studio/management-system.docx"));
  assert(czip.file("document-studio/capa.docx"));
  assert.equal((await req("/simulator")).status, 200);
  assert.equal((await req("/team-compliance")).status, 200);
  assert.equal((await req("/regulatory")).status, 200);
  const post = async (url, body) =>
    req(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  // New academy and international registration release acceptance. Synthetic fixture only.
  {
    assert.equal((await req("/academy/studio")).status, 200);
    const practice = await req("/api/azkar/practice-preview").then((x) => x.json());
    assert.equal(practice.lessons.length, 5);
    assert(
      practice.lessons.every(
        (l) =>
          l.status === "REVIEW_PENDING" &&
          !l.nodes &&
          l.entry.choices.every((c) => !("points" in c) && !("next" in c)),
      ),
    );
    const lesson = practice.lessons.find((l) => l.id === "supplier-scope"),
      attemptId = randomUUID();
    const body = {
      lessonId: lesson.id,
      version: lesson.version,
      attemptId,
      choices: ["release", "contain", "pending"],
    };
    let previewResponse = await post("/api/azkar/practice-preview", body);
    assert.equal(previewResponse.status, 200, await previewResponse.clone().text());
    const previewResult = await previewResponse.json();
    assert.equal(previewResult.score, 67);
    assert(previewResult.critical && previewResult.remediation);
    previewResponse = await post("/api/azkar/practice-preview", body);
    assert.equal(previewResponse.status, 200);
    assert.deepEqual(await previewResponse.json(), previewResult);
    assert.equal(
      (
        await post("/api/azkar/practice-preview", {
          ...body,
          choices: ["hold", "verify", "pending"],
        })
      ).status,
      409,
    );
    assert.equal(
      (
        await post("/api/azkar/practice-preview", {
          ...body,
          attemptId: randomUUID(),
          choices: ["hold", "contain"],
        })
      ).status,
      400,
    );
    assert.equal(
      (
        await req("/api/azkar/practice-preview", {
          method: "POST",
          headers: { origin: "https://invalid.example", "content-type": "application/json" },
          body: JSON.stringify(body),
        })
      ).status,
      403,
    );
    assert(
      (await req("/api/azkar/practice-preview").then((x) => x.json())).attempts.some(
        (x) => x.result.critical,
      ),
    );
    await login("demo-auditor@demo.azkar.local");
    assert.equal((await req("/api/azkar/practice-preview")).status, 403);
    cookie = "";
    assert.equal((await req("/api/azkar/practice-preview")).status, 401);
    const registration = await req("/signup");
    assert.equal(registration.status, 200);
    const signupHtml = await registration.text();
    assert(
      signupHtml.includes("Hong Kong") &&
        signupHtml.includes("Direct JAKIM preparation") &&
        (signupHtml.match(/<option/g) || []).length >= 749,
    );
    const testId = randomUUID(),
      signupBody = {
        organizationName: "Synthetic international QA " + testId,
        name: "QA applicant",
        email: "qa-" + testId + "@example.test",
        password: randomUUID() + "Aa!",
        country: "Hong Kong",
        operatingCountry: "China",
        targetMarket: "Malaysia",
        pathway: "DIRECT_JAKIM",
        industrySize: "LARGE_INDUSTRY_HAS",
      };
    assert.equal((await post("/api/auth/signup", { ...signupBody, pathway: "FHCB" })).status, 400);
    const created = await post("/api/auth/signup", signupBody);
    assert.equal(created.status, 200, await created.clone().text());
    const org = await req("/api/organizations/current").then((x) => x.json());
    assert.equal(org.country, "Hong Kong");
    assert.equal(org.institutionalGovernance.organisation.operatingCountry, "China");
    assert.equal(org.institutionalGovernance.organisation.pathway, "DIRECT_JAKIM");
    const isolated = await req("/api/azkar/practice-preview").then((x) => x.json());
    assert.equal(isolated.attempts.length, 0);
    await login("demo-admin@demo.azkar.local");
    console.log(
      "PASS studio persistence, replay conflict, critical remediation, RBAC, cross-tenant isolation and international registration",
    );
  }

  r = await post("/api/azkar/simulations", {
    kind: "audit",
    scheme: "logistics",
    track: "executive",
    level: "advanced",
    title: "Synthetic audit",
  });
  assert.equal(r.status, 201, await r.clone().text());
  const sim = await r.json();
  assert(sim.questions.length >= 14);
  assert(sim.questions.every((q) => !("correct" in q)));
  r = await post("/api/azkar/simulations?id=" + sim.id, {
    revision: 0,
    responses: {},
    finish: true,
  });
  assert.equal(r.status, 400);
  const answers = Object.fromEntries(
    sim.questions.map((q) => [q.id, { choice: 0, evidence: "Synthetic exercise", notes: "" }]),
  );
  r = await post("/api/azkar/simulations?id=" + sim.id, {
    revision: 0,
    responses: answers,
    finish: false,
  });
  assert.equal(r.status, 200);
  const draft = await r.json();
  assert.equal(draft.revision, 1);
  assert.equal(draft.result, null);
  r = await post("/api/azkar/simulations?id=" + sim.id, {
    revision: 1,
    responses: answers,
    finish: true,
  });
  assert.equal(r.status, 200, await r.clone().text());
  const finished = await r.json();
  assert.equal(finished.status, "completed");
  assert(finished.result.criticalErrors > 0);
  assert.equal(
    (
      await post("/api/azkar/simulations?id=" + sim.id, {
        revision: 2,
        responses: answers,
        finish: false,
      })
    ).status,
    409,
  );
  const rb = await req("/api/azkar/regulatory").then((r) => r.json());
  assert(rb.publishers.length >= 15);
  const source = rb.sources.find((s) => s.id === "fixture");
  assert(source);
  r = await post("/api/azkar/regulatory", {
    sourceId: "fixture",
    sha256: "0".repeat(64),
    status: "reviewed",
    version: "test",
    effectiveDate: "",
    scope: "Synthetic",
    note: "Synthetic review",
  });
  assert.equal(r.status, 400);
  r = await post("/api/azkar/regulatory", {
    sourceId: "fixture",
    sha256: source.sha256,
    status: "reviewed",
    version: "test",
    effectiveDate: "",
    scope: "Synthetic",
    note: "Synthetic review",
  });
  assert.equal(r.status, 201, await r.clone().text());
  assert.equal(
    (await req("/api/azkar/regulatory").then((r) => r.json())).sources.find(
      (s) => s.id === "fixture",
    ).reviewStatus,
    "reviewed",
  );
  const team = await req("/api/azkar/team").then((r) => r.json());
  assert(team.canAssign);
  assert(team.members.some((m) => m.id === auditorFixture.id));
  r = await post("/api/azkar/team", {
    title: "Synthetic CAPA",
    category: "CAPA",
    ownerId: adminFixture.id,
    reviewerId: auditorFixture.id,
    priority: "critical",
    dueDate: "2026-12-31",
    dependencyId: "",
  });
  assert.equal(r.status, 201, await r.clone().text());
  const teamTask = await r.json();
  const taskUrl = "/api/azkar/team?id=" + teamTask.id;
  assert.equal(
    (
      await post(taskUrl, {
        action: "submit",
        revision: 0,
        evidenceId: "invalid",
        evidenceNote: "Test",
      })
    ).status,
    400,
  );
  r = await post(taskUrl, {
    action: "submit",
    revision: 0,
    evidenceId: fixtureDocument.id,
    evidenceNote: "Synthetic evidence only",
  });
  assert.equal(r.status, 200, await r.clone().text());
  assert.equal((await r.json()).status, "submitted");
  assert.equal(
    (await post(taskUrl, { action: "approve", revision: 1, note: "Self review" })).status,
    403,
  );
  assert.equal((await req("/api/azkar/team?maintenance=1")).status, 200);
  assert.equal((await req("/evidence-review")).status, 200);
  const reviewWorkspace = await req("/api/preparation?" + caseQuery).then((x) => x.json());
  reviewWorkspace.checks["AZ-logistics-1"] = {
    status: "verified",
    source: "Synthetic source reference",
    evidence: "Synthetic evidence",
    action: "",
  };
  r = await req("/api/preparation?" + caseQuery, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(reviewWorkspace),
  });
  assert.equal(r.status, 200);
  const reviewSaved = await r.json();
  const reviewEndpoint = "/api/azkar/evidence-review";
  assert.equal(
    (
      await post(reviewEndpoint, {
        caseId: named.id,
        revision: reviewSaved.revision,
        reviewerId: adminFixture.id,
      })
    ).status,
    400,
  );
  r = await post(reviewEndpoint, {
    caseId: named.id,
    revision: reviewSaved.revision,
    reviewerId: auditorFixture.id,
  });
  assert.equal(r.status, 201, await r.clone().text());
  const reviewId = (await r.json()).id,
    reviewUrl = reviewEndpoint + "?id=" + reviewId;
  assert.equal(
    (
      await post(reviewUrl, {
        version: 0,
        requirementId: "AZ-logistics-1",
        status: "accepted",
        note: "Self approval",
      })
    ).status,
    403,
  );
  await login("demo-auditor@demo.azkar.local");
  const detail = await req(reviewUrl).then((r) => r.json());
  assert(detail.canDecide && detail.current);
  assert.equal((await req(reviewUrl + "&file=" + caseFile.id)).status, 200);
  assert.equal((await req(reviewUrl + "&file=" + evidence.id)).status, 404);
  assert.equal(
    (
      await post(reviewUrl, {
        version: 0,
        requirementId: "AZ-logistics-2",
        status: "accepted",
        note: "Missing evidence",
      })
    ).status,
    400,
  );
  r = await post(reviewUrl, {
    version: 0,
    requirementId: "AZ-logistics-1",
    status: "accepted",
    note: "Synthetic test evidence inspected",
  });
  assert.equal(r.status, 200, await r.clone().text());
  const rd = await r.json();
  assert.equal(rd.progress.accepted, 1);
  assert.equal(rd.progress.complete, false);
  assert.equal(
    (
      await post(reviewUrl, {
        version: 0,
        requirementId: "AZ-logistics-1",
        status: "changes-required",
        note: "Stale version",
      })
    ).status,
    409,
  );
  await login("demo-admin@demo.azkar.local");
  const rs = await req(reviewEndpoint + "?case=" + named.id).then((r) => r.json());
  assert.equal(rs.review.accepted, 1);
  assert(rs.review.current);
  r = await req("/api/preparation/evidence?" + caseQuery + "&id=" + caseFile.id, {
    method: "DELETE",
  });
  assert.equal(r.status, 200);
  const stale = await req(reviewEndpoint + "?case=" + named.id).then((r) => r.json());
  assert.equal(stale.review.current, false);
  assert.equal(stale.review.complete, false);
  await login("demo-auditor@demo.azkar.local");
  assert.equal((await req(reviewUrl + "&file=" + caseFile.id)).status, 404);
  assert.equal(
    (
      await post(reviewUrl, {
        version: 1,
        requirementId: "AZ-logistics-1",
        status: "accepted",
        note: "Changed evidence",
      })
    ).status,
    409,
  );
  console.log(
    "PASS independent evidence review, attachment scoping, self-approval rejection, missing evidence rejection, revision conflict and invalidation",
  );

  assert.equal((await req("/api/azkar/simulations?id=" + sim.id)).status, 404);
  assert.equal(
    (
      await post("/api/azkar/regulatory", {
        sourceId: "fixture",
        sha256: source.sha256,
        status: "reviewed",
        version: "test",
        scope: "Test",
        note: "Test",
      })
    ).status,
    403,
  );
  r = await post(taskUrl, { action: "approve", revision: 1, note: "Synthetic evidence verified" });
  assert.equal(r.status, 200, await r.clone().text());
  assert.equal((await r.json()).status, "approved");
  assert((await req(taskUrl).then((r) => r.json())).some((e) => e.action === "approve"));
  console.log(
    "PASS persistent simulation, server scoring, review conflict and user isolation; regulatory version review; independent team approval and maintenance",
  );

  assert.equal((await req("/api/azkar/learning").then((r) => r.json()))[0].completed, 0);
  assert(
    !(await req("/api/azkar/command").then((r) => r.json())).tasks.some((t) => t.id === task.id),
  );
  assert.equal(
    (
      await req("/api/azkar/command", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: task.id, status: "open" }),
      })
    ).status,
    404,
  );
  console.log(
    "PASS Academy, learning progress and task isolation, Command Centre, specialized documents and package",
  );

  assert.equal((await req("/api/preparation?" + caseQuery)).status, 404);
  assert.equal((await req("/api/preparation/evidence?" + caseQuery)).status, 404);
  console.log(
    "PASS case creation, history, milestone persistence, case/mode/user isolation and branded export",
  );
  assert.notEqual(
    (await req("/api/preparation?mode=practice").then((x) => x.json())).applicant,
    w.applicant,
  );
  assert.equal(
    (await req("/api/preparation/evidence?mode=practice").then((x) => x.json())).some(
      (x) => x.id === evidence.id,
    ),
    false,
  );
  assert.equal((await req("/api/preparation/export?mode=practice&format=zip")).status, 403);
  console.log(
    "PASS authentication, page render, revision conflict, mode isolation, user isolation, evidence upload, export permissions and ZIP attachment",
  );
  await login("demo-admin@demo.azkar.local");
  const aiBody = {
    persona: "knowledge",
    language: "en",
    difficulty: "beginner",
    question: "zzqvvxyzz",
    confirmExternal: true,
    saveConversation: true,
  };
  r = await post("/api/azkar/ai", aiBody);
  assert.equal(r.status, 200, await r.clone().text());
  const savedChat = (await r.json()).conversation;
  assert(savedChat?.id && savedChat.revision === 1);
  const chatUrl = "/api/azkar/conversations?id=" + savedChat.id;
  assert.equal((await req(chatUrl).then((x) => x.json())).turns.length, 1);
  r = await post("/api/azkar/ai", { ...aiBody, threadId: savedChat.id, threadRevision: 0 });
  assert.equal(r.status, 409);
  await login("demo-auditor@demo.azkar.local");
  assert.equal((await req(chatUrl)).status, 404);
  assert.equal((await req(chatUrl, { method: "DELETE" })).status, 404);
  await login("demo-admin@demo.azkar.local");
  assert.equal((await req(chatUrl, { method: "DELETE" })).status, 200);
  assert.equal((await req(chatUrl)).status, 404);
  console.log("PASS opt-in AI history, ownership, revision conflicts and deletion");
  r = await post("/api/azkar/command", {
    title: "Synthetic recurring review",
    dueDate: "2028-01-31",
    priority: "high",
    cadence: "monthly",
  });
  assert.equal(r.status, 201);
  const recurring = await r.json();
  const updateRecurring = async (status) =>
    req("/api/azkar/command", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: recurring.id, status }),
    });
  assert.equal((await updateRecurring("done")).status, 200);
  assert.equal((await updateRecurring("open")).status, 200);
  assert.equal((await updateRecurring("done")).status, 200);
  const nextTasks = (await req("/api/azkar/command").then((x) => x.json())).tasks.filter(
    (t) => t.title === "Synthetic recurring review" && t.dueDate === "2028-02-29",
  );
  assert.equal(nextTasks.length, 1);
  assert.equal(nextTasks[0].cadence, "monthly");
  assert.equal((await req("/notifications")).status, 200);
  const noticeList = await req("/api/azkar/notifications").then((x) => x.json());
  const notice = noticeList.find((x) => x.title === "Synthetic recurring review");
  assert(notice && !notice.read);
  assert.equal((await post("/api/azkar/notifications", { ids: [notice.id] })).status, 200);
  assert(
    (await req("/api/azkar/notifications").then((x) => x.json())).find((x) => x.id === notice.id)
      .read,
  );
  assert.equal((await post("/api/azkar/notifications", { ids: ["0".repeat(64)] })).status, 400);
  const calendar = await req("/api/azkar/notifications?format=ics");
  assert.equal(calendar.status, 200);
  assert((await calendar.text()).includes("DTSTART;VALUE=DATE:20280229"));
  console.log(
    "PASS recurring action, leap-year scheduling, idempotent completion, notifications and calendar",
  );
  assert.equal((await req("/controlled-documents")).status, 200);
  const docApi = "/api/azkar/controlled-documents";
  const df = new FormData();
  df.append("requirementId", "AZ-logistics-1");
  df.append(
    "file",
    new Blob(["%PDF-1.4\nControlled synthetic evidence\n%%EOF"], { type: "application/pdf" }),
    "controlled.pdf",
  );
  r = await req("/api/preparation/evidence?" + caseQuery, { method: "POST", body: df });
  assert.equal(r.status, 201);
  const docFile = await r.json();
  assert.equal(
    (await post(docApi, { caseId: named.id, templateId: "policy", reviewerId: adminFixture.id }))
      .status,
    400,
  );
  r = await post(docApi, { caseId: named.id, templateId: "policy", reviewerId: auditorFixture.id });
  assert.equal(r.status, 201, await r.clone().text());
  let cd = await r.json();
  const docUrl = docApi + "?id=" + cd.id;
  assert.equal((await post(docUrl, { action: "submit", version: 0 })).status, 400);
  r = await post(docUrl, {
    action: "save",
    version: 0,
    title: "Synthetic controlled policy",
    applicant: "CASE TEST",
    premises: "Synthetic site",
    source: "Synthetic test clause",
    rows: [["Test policy", "Scope", "Team", "Pending", ""]],
    fileIds: [docFile.id],
  });
  assert.equal(r.status, 200, await r.clone().text());
  cd = await r.json();
  assert.equal((await post(docUrl, { action: "save", version: 0 })).status, 409);
  r = await post(docUrl, { action: "submit", version: cd.version });
  assert.equal(r.status, 200);
  cd = await r.json();
  assert.equal(
    (await post(docUrl, { action: "approve", version: cd.version, note: "Self approval" })).status,
    403,
  );
  await login("demo-auditor@demo.azkar.local");
  assert.equal((await req(docUrl + "&file=" + docFile.id)).status, 200);
  assert.equal((await req(docUrl + "&file=" + evidence.id)).status, 404);
  r = await post(docUrl, {
    action: "approve",
    version: cd.version,
    note: "Synthetic reviewed evidence",
  });
  assert.equal(r.status, 200, await r.clone().text());
  cd = await r.json();
  assert.equal(cd.state, "approved");
  await login("demo-admin@demo.azkar.local");
  r = await post(docUrl, { action: "publish", version: cd.version });
  assert.equal(r.status, 200);
  cd = await r.json();
  assert.equal(cd.state, "published");
  const issued = cd.version;
  for (const format of ["docx", "xlsx", "pdf"]) {
    r = await req(docUrl + "&format=" + format);
    assert.equal(r.status, 200, await r.clone().text());
    assert((await r.arrayBuffer()).byteLength > 100);
  }
  r = await post(docUrl, { action: "revise", version: issued, note: "Synthetic process change" });
  assert.equal(r.status, 200);
  cd = await r.json();
  assert.equal(cd.revision, 2);
  assert.equal(cd.content.approval, null);
  assert(cd.history.some((h) => h.version === issued && h.state === "published"));
  assert.equal((await req(docUrl + "&format=docx&version=" + issued)).status, 200);
  console.log(
    "PASS controlled document drafting, independent evidence review, publication, revision history and three export formats",
  );
  assert.equal((await req("/api/azkar/clauses")).status, 200);
  assert.equal((await req("/clauses")).status, 200);
  const clauses = await req("/api/azkar/clauses").then((x) => x.json());
  assert(clauses.rows.length > 100);
  assert(clauses.rows.some((x) => x.status === "unverified"));
  assert.equal(
    (
      await post("/api/azkar/clauses", {
        requirementId: clauses.rows[0].id,
        sourceId: "fixture",
        status: "validated",
      })
    ).status,
    400,
  );
  const manifestPath = path.join(knowledge, "manifest.json"),
    manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const excerpt = "satu (1) kali setahun pada setiap cawangan synthetic fixture only";
  const primary = "===== PDF PAGE 12 =====\n" + excerpt + "\n";
  for (const [id, kind, content] of [
    ["mhms", "official-copy", primary],
    ["executive", "training", fixture],
  ]) {
    writeFileSync(path.join(knowledge, id + ".txt"), content);
    manifest.push({
      id,
      title: "Synthetic " + id,
      file: id + ".txt",
      kind,
      url: "",
      sha256: createHash("sha256").update(content).digest("hex"),
      bytes: Buffer.byteLength(content),
      reviewStatus: "test",
      ingestedAt: "2026-01-01",
    });
  }
  writeFileSync(manifestPath, JSON.stringify(manifest));
  const standardText =
    "===== PDF PAGE 1 =====\nSynthetic standard evidence for test purposes only.";
  const standard = {
    id: "synthetic-standard",
    title: "Synthetic standard",
    file: "synthetic-standard.txt",
    kind: "standard-review",
    quality: "text",
    url: "",
    sha256: createHash("sha256").update(standardText).digest("hex"),
    bytes: Buffer.byteLength(standardText),
    reviewStatus: "pending-review",
    ingestedAt: "2026-01-01",
  };
  writeFileSync(path.join(knowledge, "synthetic-standard.txt"), standardText);
  manifest.push(standard);
  writeFileSync(manifestPath, JSON.stringify(manifest));
  const standardReview = {
    sourceId: standard.id,
    sha256: standard.sha256,
    status: "reviewed",
    version: "test-edition",
    effectiveDate: "",
    scope: "Synthetic",
    note: "Synthetic fixture only",
  };
  assert.equal((await post("/api/azkar/regulatory", standardReview)).status, 400);
  assert.equal(
    (
      await post("/api/azkar/regulatory", {
        ...standardReview,
        licenseConfirmed: true,
        licenseNote: "Synthetic authorized test material",
      })
    ).status,
    201,
  );
  assert(
    (await req("/api/azkar/clauses").then((r) => r.json())).sources.some(
      (s) => s.id === standard.id && s.reviewed,
    ),
  );
  console.log("PASS authorized standard edition and license review");
  const primarySource = manifest.find((x) => x.id === "mhms");
  assert.equal(
    (
      await post("/api/azkar/regulatory", {
        sourceId: "mhms",
        sha256: primarySource.sha256,
        status: "reviewed",
        version: "test-edition",
        effectiveDate: "",
        scope: "Synthetic",
        note: "Synthetic fixture only",
      })
    ).status,
    201,
  );
  const crs = await req("/api/azkar/clauses").then((x) => x.json()),
    candidate = crs.rows.find((x) => x.key === "INTERNAL_AUDIT_FREQUENCY");
  assert.equal(candidate.status, "text-compared");
  const reviewBody = {
    requirementId: candidate.id,
    sourceId: "mhms",
    sha256: primarySource.sha256,
    locator: "PDF page 12",
    excerpt,
    version: "test-edition",
    note: "Synthetic review only",
    status: "validated",
  };
  assert.equal(
    (await post("/api/azkar/clauses", { ...reviewBody, locator: "PDF page 13" })).status,
    400,
  );
  assert.equal((await post("/api/azkar/clauses", { ...reviewBody, version: "stale" })).status, 400);
  assert.equal((await post("/api/azkar/clauses", reviewBody)).status, 201);
  assert.equal(
    (await req("/api/azkar/clauses").then((x) => x.json())).rows.find((x) => x.id === candidate.id)
      .status,
    "validated",
  );
  assert.equal((await req("/curriculum")).status, 200);
  const learning = await req("/api/azkar/curriculum").then((x) => x.json());
  assert.equal(learning.courses.length, 11);
  assert(learning.courses.every((c) => c.questions.every((q) => !("correct" in q))));
  assert.equal(
    (await post("/api/azkar/curriculum", { action: "exam", courseId: "executive", answers: {} }))
      .status,
    400,
  );
  const ex = await req("/api/azkar/learning?course=executive").then((x) => x.json());
  for (const u of ex.units)
    assert.equal(
      (await post("/api/azkar/learning", { courseId: "executive", unitId: u.id, completed: true }))
        .status,
      200,
    );
  const examAnswers = Object.fromEntries(
    Array.from({ length: 6 }, (_, i) => ["executive-" + (i + 1), [0, 2, 1][i % 3]]),
  );
  r = await post("/api/azkar/curriculum", {
    action: "exam",
    courseId: "executive",
    answers: examAnswers,
  });
  assert.equal(r.status, 200, await r.clone().text());
  assert.equal((await r.json()).score, 100);
  r = await post("/api/azkar/curriculum", {
    action: "submit",
    courseId: "executive",
    reviewerId: auditorFixture.id,
    documentId: fixtureDocument.id,
    note: "Synthetic capstone",
  });
  assert.equal(r.status, 200, await r.clone().text());
  const practical = (await r.json()).id;
  const practicalReview = {
    action: "review",
    id: practical,
    courseId: "executive",
    marks: { scope: 25, evidence: 30, controls: 30, review: 15 },
    note: "Synthetic reviewer evaluation",
  };
  assert.equal((await post("/api/azkar/curriculum", practicalReview)).status, 403);
  await login("demo-auditor@demo.azkar.local");
  assert.equal((await post("/api/azkar/curriculum", practicalReview)).status, 200);
  await login("demo-admin@demo.azkar.local");
  assert(
    (await req("/api/azkar/curriculum").then((x) => x.json())).courses.find(
      (c) => c.id === "executive",
    ).competency,
  );
  console.log(
    "PASS exact-source clause review and stale reference rejection; assessed curriculum and independent practical review",
  );
  assert.equal((await req("/forecast")).status, 200);
  const badLogin = await req("/api/auth/login", {
    method: "POST",
    headers: { origin: "https://external.example", "content-type": "application/json" },
    body: JSON.stringify({ email: "test@example.test", password: "invalid" }),
  });
  assert.equal(badLogin.status, 403);
  const hdr = await req("/api/auth/me");
  assert(hdr.headers.get("cache-control").includes("no-store"));
  assert(hdr.headers.get("content-security-policy").includes("frame-ancestors"));
  assert(!hdr.headers.get("content-security-policy").includes("posthog.com"));
  console.log(
    "PASS clause register, curriculum answer isolation, forecast page and cross-origin authentication rejection",
  );
  const priorCookie = cookie;
  assert.equal((await req("/api/auth/logout", { method: "POST" })).status, 200);
  cookie = priorCookie;
  assert.equal((await req("/api/auth/me")).status, 401);
  console.log("PASS server-side logout revocation");
  cookie = "";
  for (let i = 0; i < 20; i++) {
    const invalid = await post("/api/auth/login", {
      email: "security-fixture@example.test",
      password: "incorrect",
    });
    assert([401, 429].includes(invalid.status));
  }
  assert.equal(
    (
      await post("/api/auth/login", {
        email: "security-fixture@example.test",
        password: "incorrect",
      })
    ).status,
    429,
  );
  console.log("PASS persistent authentication rate limiting");
} catch (e) {
  console.error(e, log);
  process.exitCode = 1;
} finally {
  child.kill();
  await pause(1000);
  try {
    rmSync(temp, { recursive: true, force: true });
  } catch (e) {
    console.warn("Temporary test database cleanup failed", e.message);
  }
}
