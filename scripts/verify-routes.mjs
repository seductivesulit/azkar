import fs from "node:fs";
import { PrismaClient } from "@prisma/client";

const BASE = process.env.TAQYID_BASE_URL ?? "http://127.0.0.1:3111";
const prisma = new PrismaClient();

const routes = JSON.parse(
  fs.readFileSync(new URL("../src/config/routes.generated.json", import.meta.url), "utf8")
);

const cookieJar = [];

function storeCookies(response) {
  for (const entry of response.headers.getSetCookie?.() ?? []) {
    const pair = entry.split(";")[0].trim();
    const index = cookieJar.findIndex((cookie) => cookie.split("=")[0] === pair.split("=")[0]);
    if (index >= 0) cookieJar[index] = pair;
    else cookieJar.push(pair);
  }
}

async function request(urlPath, init = {}) {
  const response = await fetch(`${BASE}${urlPath}`, {
    ...init,
    redirect: "manual",
    headers: { ...(init.headers ?? {}), cookie: cookieJar.join("; ") },
  });
  storeCookies(response);
  await response.text();
  return response.status;
}

async function firstId(delegate, where) {
  const row = await delegate.findFirst({ where });
  return row?.id ?? null;
}

const organization = await prisma.organizations.findFirst({ where: { isDemo: true } });
if (!organization) throw new Error("No seeded organisation found — run npm run db:seed.");
const orgId = organization.id;

const ids = {
  id: null,
  token: "demo-invitation-token",
  checklistId: await firstId(prisma.audit_checklists, { organizationId: orgId }),
  ncrId: await firstId(prisma.ncrs, { organizationId: orgId }),
  batchId: await firstId(prisma.importBatch, { organizationId: orgId }),
  slug: await (async () => {
    const article = await prisma.help_articles.findFirst({ where: { isPublished: true } });
    return article?.slug ?? null;
  })(),
};

const resourceIds = {
  audits: await firstId(prisma.audits, { organizationId: orgId }),
  certificates: await firstId(prisma.certificates, { organizationId: orgId }),
  documents: await firstId(prisma.documents, { organizationId: orgId }),
  ncrs: await firstId(prisma.ncrs, { organizationId: orgId }),
  personnel: await firstId(prisma.personnel, { organizationId: orgId }),
  products: await firstId(prisma.product, { organizationId: orgId }),
  rawMaterials: await firstId(prisma.rawMaterial, { organizationId: orgId }),
  suppliers: await firstId(prisma.suppliers, { organizationId: orgId }),
  committeeMeetings: await firstId(prisma.committeeMeeting, { organizationId: orgId }),
  committeeMembers: await firstId(prisma.halalCommitteeMember, { organizationId: orgId }),
  hcpLogs: await firstId(prisma.hcpMonitoringLog, { organizationId: orgId }),
  hasManuals: await firstId(prisma.hasManual, { organizationId: orgId }),
  ihcsManuals: await firstId(prisma.ihcsManual, { organizationId: orgId }),
  ihcsProcedures: await firstId(prisma.ihcsProcedure, { organizationId: orgId }),
  halalPolicies: await firstId(prisma.halalPolicy, { organizationId: orgId }),
  hasReviews: await firstId(prisma.hasReview, { organizationId: orgId }),
  sertuRecords: await firstId(prisma.sertuRecord, { organizationId: orgId }),
  trainings: await firstId(prisma.halalTraining, { organizationId: orgId }),
  productionBatches: await firstId(prisma.productionBatch, { organizationId: orgId }),
  recallSimulations: await firstId(prisma.recallSimulation, { organizationId: orgId }),
  auditReadinessReports: await firstId(prisma.auditReadinessReport, { organizationId: orgId }),
  importBatches: await firstId(prisma.importBatch, { organizationId: orgId }),
};

const login = await request("/api/auth/login", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ email: "demo-admin@demo.taqyid.local", password: "Demo!2026" }),
});
if (login !== 200) throw new Error(`Login failed with status ${login}`);

const routeIds = {
  "/invite/:token": "demo-invitation-token",
  "/audits/:id": resourceIds.audits,
  "/audits/:id/edit": resourceIds.audits,
  "/audits/:id/checklists": resourceIds.audits,
  "/audits/:id/checklists/new": resourceIds.audits,
  "/audits/:id/checklists/:checklistId": resourceIds.audits,
  "/audits/:id/ncrs": resourceIds.audits,
  "/audits/:id/ncrs/new": resourceIds.audits,
  "/audits/:id/ncrs/:ncrId": resourceIds.audits,
  "/audits/:id/report": resourceIds.audits,
  "/audits/readiness-reports/:id": resourceIds.auditReadinessReports,
  "/certificates/:id": resourceIds.certificates,
  "/certificates/:id/edit": resourceIds.certificates,
  "/certificates/:id/renew": resourceIds.certificates,
  "/certificates/import/:batchId": resourceIds.importBatches,
  "/documents/:id": resourceIds.documents,
  "/has/committee/meetings/:id": resourceIds.committeeMeetings,
  "/has/committee/members/:id": resourceIds.committeeMembers,
  "/has/hcp/:id": resourceIds.hcpLogs,
  "/has/manual/:id": resourceIds.hasManuals,
  "/has/policy/:id": resourceIds.halalPolicies,
  "/has/review/:id": resourceIds.hasReviews,
  "/has/sertu/:id": resourceIds.sertuRecords,
  "/has/training/:id": resourceIds.trainings,
  "/help/guides/:slug": ids.slug,
  "/ihcs/manual/:id": resourceIds.ihcsManuals,
  "/ihcs/procedures/:id": resourceIds.ihcsProcedures,
  "/ncrs/:id": resourceIds.ncrs,
  "/personnel/:id": resourceIds.personnel,
  "/personnel/:id/edit": resourceIds.personnel,
  "/products/:id": resourceIds.products,
  "/raw-materials/:id": resourceIds.rawMaterials,
  "/raw-materials/:id/edit": resourceIds.rawMaterials,
  "/suppliers/:id": resourceIds.suppliers,
  "/suppliers/:id/edit": resourceIds.suppliers,
  "/traceability/batches/:id": resourceIds.productionBatches,
  "/traceability/recall/:id": resourceIds.recallSimulations,
  "/readiness/r/:token": "demo-readiness-token",
  "/register/:token": "demo-register-token",
  "/s/:token": "demo-supplier-portal-token",
  "/verify/:id": resourceIds.certificates,
};

function resolveDynamic(path) {
  const concrete = routeIds[path];
  if (!concrete) return "__missing__";
  return path.replace(/:(\w+)/g, (_match, name) => {
    if (name === "checklistId") return ids.checklistId ?? "__missing__";
    if (name === "ncrId") return ids.ncrId ?? "__missing__";
    if (name === "batchId") return ids.batchId ?? "__missing__";
    if (name === "token") return concrete;
    if (name === "slug") return concrete;
    return concrete;
  });
}

const results = [];
for (const route of routes.static) {
  results.push({ path: route.path, status: await request(route.path) });
}
for (const route of routes.dynamic) {
  const resolved = resolveDynamic(route.path);
  results.push({ path: route.path, status: await request(resolved) });
}

// The super-admin console is reserved for the SUPER_ADMIN role, so it is
// expected to be absent for the organisation administrator and is checked
// separately with that account.
const ROLE_GATED_PATHS = new Set(["/super-admin"]);
const failures = results.filter(
  (result) => result.status !== 200 && !ROLE_GATED_PATHS.has(result.path)
);
const gated = results.filter((result) => ROLE_GATED_PATHS.has(result.path));
console.log(`checked ${results.length} routes — ${results.length - failures.length} returned 200`);
for (const failure of failures) console.log(`${failure.status}  ${failure.path}`);
for (const route of gated) {
  console.log(`${route.status}  ${route.path} (role gated, expected for ADMIN)`);
}

cookieJar.length = 0;
const superAdminLogin = await request("/api/auth/login", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ email: "demo-superadmin@demo.taqyid.local", password: "Demo!2026" }),
});
if (superAdminLogin !== 200) throw new Error(`Super-admin login failed: ${superAdminLogin}`);
const superAdminStatus = await request("/super-admin");
console.log(`/super-admin as SUPER_ADMIN → ${superAdminStatus}`);
if (superAdminStatus !== 200) failures.push({ path: "/super-admin", status: superAdminStatus });

await prisma.$disconnect();
process.exitCode = failures.length === 0 ? 0 : 1;
