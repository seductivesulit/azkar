import fs from "node:fs";

const BASE = process.env.TAQYID_BASE_URL ?? "http://127.0.0.1:3111";
const CAPTURED = new URL(
  "../../taqyid_re/rea_evidence/authenticated_api_responses_redacted.json",
  import.meta.url
);

const captured = JSON.parse(fs.readFileSync(CAPTURED, "utf8")).filter((entry) =>
  entry.url.startsWith("https://app.taqyid.cloud/api/")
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
  const text = await response.text();
  try {
    return { status: response.status, body: JSON.parse(text) };
  } catch {
    return { status: response.status, body: text };
  }
}

function shape(value, depth = 0) {
  if (depth > 4) return "…";
  if (value === null) return "null";
  if (Array.isArray(value)) {
    return value.length === 0 ? [] : [shape(value[0], depth + 1)];
  }
  if (typeof value === "object") {
    const result = {};
    for (const key of Object.keys(value)) result[key] = shape(value[key], depth + 1);
    return result;
  }
  if (typeof value === "number") return Number.isInteger(value) ? "integer" : "number";
  return typeof value;
}

/**
 * Compares the captured production payload with the local payload.
 * Structural gaps (a key the production response has and the local one
 * lacks, or a type conflict between two non-null values) fail the gate.
 * Differences caused by the seeded demo data — a populated field where the
 * production organisation was empty — are reported as notes.
 */
function diff(expected, actual, path = "$") {
  const problems = [];
  const notes = [];
  if (Array.isArray(expected) || Array.isArray(actual)) {
    if (!Array.isArray(expected) || !Array.isArray(actual)) {
      return { problems: [`${path}: array shape mismatch`], notes };
    }
    if (expected.length === 0 || actual.length === 0) return { problems, notes };
    return diff(unionShape(expected), unionShape(actual), `${path}[]`);
  }
  if (expected && actual && typeof expected === "object" && typeof actual === "object") {
    // Alert metadata keys depend on the alert type, so the captured payload
    // only carries the keys of the production organisation's alert mix.
    const metadataOnly = path.endsWith(".metadata");
    for (const key of new Set([...Object.keys(expected), ...Object.keys(actual)])) {
      if (!(key in expected)) {
        notes.push(`${path}.${key}: extra key in local response`);
        continue;
      }
      if (!(key in actual)) {
        const message = `${path}.${key}: missing key in local response`;
        if (metadataOnly) notes.push(message);
        else problems.push(message);
        continue;
      }
      const nested = diff(expected[key], actual[key], `${path}.${key}`);
      problems.push(...nested.problems);
      notes.push(...nested.notes);
    }
    return { problems, notes };
  }
  if (expected === actual) return { problems, notes };
  if (expected === "null" || actual === "null") {
    notes.push(`${path}: ${JSON.stringify(expected)} != ${JSON.stringify(actual)}`);
    return { problems, notes };
  }
  problems.push(`${path}: ${expected} != ${actual}`);
  return { problems, notes };
}

/** Union of the keys present across every element of an array. */
function unionShape(items) {
  if (items.length === 0) return {};
  const union = {};
  for (const item of items) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    for (const [key, value] of Object.entries(item)) {
      if (!(key in union)) union[key] = value;
      else if (union[key] !== value && typeof union[key] === "object" && union[key] !== null) {
        union[key] = { ...union[key], ...value };
      }
    }
  }
  return union;
}

const login = await request("/api/auth/login", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ email: "demo-admin@demo.taqyid.local", password: "Demo!2026" }),
});
if (login.status !== 200) throw new Error(`Login failed with status ${login.status}`);

const seen = new Map();
for (const entry of captured) {
  const path = entry.url.replace("https://app.taqyid.cloud", "");
  const current = seen.get(path);
  if (!current || (current.body_state !== "captured" && entry.body_state === "captured")) {
    seen.set(path, entry);
  }
}

let failures = 0;
for (const [path, entry] of seen) {
  const local = await request(path);
  let capturedBody = entry.body;
  if (typeof capturedBody === "string") {
    try {
      capturedBody = JSON.parse(capturedBody);
    } catch {
      console.log(`SKIP  ${path} (captured body is not JSON)`);
      continue;
    }
  }
  const { problems, notes } = diff(shape(capturedBody), shape(local.body));
  if (problems.length === 0) {
    console.log(`OK    ${path}${notes.length ? ` (${notes.length} seeded-data differences)` : ""}`);
    for (const note of notes.slice(0, 4)) console.log(`        note: ${note}`);
    continue;
  }
  failures += 1;
  console.log(`DIFF  ${path} (captured ${entry.status} / local ${local.status})`);
  for (const problem of problems.slice(0, 12)) console.log(`        ${problem}`);
}

console.log(`\n${seen.size - failures}/${seen.size} endpoints match the captured response shape`);
process.exitCode = failures === 0 ? 0 : 1;
