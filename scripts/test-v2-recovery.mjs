// Isolated recovery acceptance drill. No production database or external destination.
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, readFileSync, writeFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createHash, createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
const start = Date.now(),
  source = path.resolve(process.argv[2] || "prisma/dev.db");
const sha = (b) => createHash("sha256").update(b).digest("hex");
const quote = (s) => '"' + s.replaceAll('"', '""') + '"';
const stringify = (v) =>
  JSON.stringify(v, (_, x) =>
    typeof x === "bigint"
      ? { $integer: x.toString() }
      : x instanceof Uint8Array
        ? { $blob: Buffer.from(x).toString("base64") }
        : x,
  );
assert(statSync(source).size < 64 * 1024 * 1024, "Fixture exceeds drill size ceiling");
const temp = mkdtempSync(path.join(tmpdir(), "azkar-restore-drill-"));
let src, restored;
function inventory(db) {
  const integrity = db.prepare("PRAGMA integrity_check").all();
  assert.equal(integrity.length, 1);
  assert.equal(Object.values(integrity[0])[0], "ok");
  const schemas = db
    .prepare(
      "SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' ORDER BY type,name",
    )
    .all();
  const rows = schemas
    .filter((s) => s.type === "table")
    .map((s) => {
      const st = db.prepare("SELECT * FROM " + quote(s.name));
      st.setReadBigInts(true);
      const hashes = st
        .all()
        .map((row) => sha(stringify(row)))
        .sort();
      return { name: s.name, count: hashes.length, digest: sha(hashes.join("\n")) };
    });
  return {
    schema: sha(stringify(schemas)),
    tables: rows,
    foreignKeyViolations: db
      .prepare("PRAGMA foreign_key_check")
      .all()
      .map((x) => stringify(x))
      .sort(),
  };
}
try {
  src = new DatabaseSync(source, { readOnly: true });
  const users = src.prepare("SELECT email FROM users").all();
  assert(
    users.length > 0 &&
      users.every((u) => typeof u.email === "string" && u.email.endsWith("@demo.azkar.local")),
    "Only isolated synthetic demo fixtures are eligible",
  );
  const before = inventory(src);
  const snapshot = path.join(temp, "snapshot.db");
  src.prepare("VACUUM INTO ?").run(snapshot);
  src.close();
  src = undefined;
  const db = readFileSync(snapshot);
  const evidence = Buffer.from("AZKAR synthetic recovery evidence fixture\n", "utf8");
  const config = { schema: 1, environment: "synthetic-recovery-drill", provider: "sqlite" };
  const payload = Buffer.from(
    JSON.stringify({
      database: db.toString("base64"),
      databaseSha256: sha(db),
      evidence: evidence.toString("base64"),
      evidenceSha256: sha(evidence),
      config,
      inventory: before,
    }),
  );
  const key = randomBytes(32),
    iv = randomBytes(12),
    aad = Buffer.from("AZKAR recovery drill v1");
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(aad);
  const ciphertext = Buffer.concat([cipher.update(payload), cipher.final()]);
  const tag = cipher.getAuthTag();
  const decrypt = (data) => {
    const d = createDecipheriv("aes-256-gcm", key, iv);
    d.setAAD(aad);
    d.setAuthTag(tag);
    return Buffer.concat([d.update(data), d.final()]);
  };
  const changed = Buffer.from(ciphertext);
  changed[0] ^= 1;
  assert.throws(() => decrypt(changed));
  const record = JSON.parse(decrypt(ciphertext).toString("utf8"));
  const destination = path.join(temp, "restored.db"),
    restoredEvidence = path.join(temp, "restored-evidence.txt");
  writeFileSync(destination, Buffer.from(record.database, "base64"), { flag: "wx", mode: 0o600 });
  writeFileSync(restoredEvidence, Buffer.from(record.evidence, "base64"), {
    flag: "wx",
    mode: 0o600,
  });
  assert.equal(sha(readFileSync(destination)), record.databaseSha256);
  assert.equal(sha(readFileSync(restoredEvidence)), record.evidenceSha256);
  assert.deepEqual(record.config, config);
  restored = new DatabaseSync(destination, { readOnly: true });
  assert.deepEqual(inventory(restored), before);
  console.log(
    JSON.stringify({
      status: "PASS",
      scope: "isolated synthetic SQLite database and one synthetic evidence file",
      tables: before.tables.length,
      records: before.tables.reduce((s, t) => s + t.count, 0),
      foreignKeyViolations: before.foreignKeyViolations.length,
      authenticatedEncryption: "AES-256-GCM",
      tamperRejected: true,
      elapsedMs: Date.now() - start,
      productionRecovery: false,
    }),
  );
} finally {
  if (src) src.close();
  if (restored) restored.close();
  rmSync(temp, { recursive: true, force: true });
}
