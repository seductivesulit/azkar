import assert from "node:assert/strict";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { verifyKnowledge, preflight } from "./runtime-preflight.mjs";
const dir = await mkdtemp(path.join(tmpdir(), "azkar-preflight-"));
try {
  const data = Buffer.from("Synthetic instructional fixture, not an authoritative standard.");
  const s = {
    id: "fixture",
    kind: "training",
    reviewStatus: "unreviewed",
    bytes: data.length,
    sha256: createHash("sha256").update(data).digest("hex"),
  };
  await writeFile(path.join(dir, "fixture.txt"), data);
  await writeFile(path.join(dir, "manifest.json"), JSON.stringify([s]));
  assert.equal((await verifyKnowledge(dir)).eligible, 1);
  const request = async () => new Response(JSON.stringify({ models: [{ name: "qwen3:4b" }] }));
  const ok = await preflight({ directory: dir, provider: "ollama", model: "qwen3:4b", request });
  assert.equal(ok.status, "PASS");
  await assert.rejects(
    preflight({ directory: dir, provider: "ollama", model: "missing", request }),
    /OLLAMA_MODEL_NOT_AVAILABLE/,
  );
  await assert.rejects(
    preflight({ directory: dir, provider: "groq" }),
    /HOSTED_AI_REQUIRES_SEPARATE_QUALIFICATION/,
  );
  await writeFile(path.join(dir, "fixture.txt"), Buffer.alloc(data.length, 88));
  await assert.rejects(verifyKnowledge(dir), /KNOWLEDGE_HASH_MISMATCH/);
  await writeFile(path.join(dir, "manifest.json"), "[]");
  await assert.rejects(verifyKnowledge(dir), /KNOWLEDGE_MANIFEST_INVALID/);
  console.log(
    "PASS runtime preflight: dependency, integrity, model availability, corruption rejection and hosted provider isolation",
  );
} finally {
  await rm(dir, { recursive: true, force: true });
}
