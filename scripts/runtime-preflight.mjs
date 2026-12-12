import { readFile, stat, realpath } from "node:fs/promises";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
const require = createRequire(import.meta.url);
const digest = (b) => createHash("sha256").update(b).digest("hex");
const kinds = new Set(["official-copy", "training", "training-reference"]);
export async function verifyKnowledge(directory) {
  const root = await realpath(directory);
  const manifestPath = path.join(root, "manifest.json");
  const manifestBytes = await readFile(manifestPath);
  if (manifestBytes.length > 20_000_000) throw Error("KNOWLEDGE_MANIFEST_TOO_LARGE");
  const manifest = JSON.parse(manifestBytes.toString("utf8"));
  if (!Array.isArray(manifest) || !manifest.length || manifest.length > 1000)
    throw Error("KNOWLEDGE_MANIFEST_INVALID");
  const ids = new Set();
  let eligible = 0;
  for (const s of manifest) {
    if (
      !s ||
      typeof s.id !== "string" ||
      !/^[a-z0-9][a-z0-9-]{0,79}$/.test(s.id) ||
      ids.has(s.id) ||
      !Number.isSafeInteger(s.bytes) ||
      s.bytes < 0 ||
      s.bytes > 20_000_000 ||
      typeof s.sha256 !== "string" ||
      !/^[a-f0-9]{64}$/.test(s.sha256)
    )
      throw Error("KNOWLEDGE_ENTRY_INVALID");
    ids.add(s.id);
    const file = await realpath(path.join(root, s.id + ".txt"));
    const rel = path.relative(root, file);
    if (!rel || rel.startsWith("..") || path.isAbsolute(rel)) throw Error("KNOWLEDGE_PATH_INVALID");
    const st = await stat(file);
    if (!st.isFile() || st.size !== s.bytes) throw Error("KNOWLEDGE_SIZE_MISMATCH");
    const bytes = await readFile(file);
    if (bytes.length !== s.bytes || digest(bytes) !== s.sha256)
      throw Error("KNOWLEDGE_HASH_MISMATCH");
    if (
      kinds.has(s.kind) &&
      !s.id.startsWith("web-reference-") &&
      !s.id.startsWith("local-") &&
      !["superseded", "withdrawn"].includes(s.reviewStatus)
    )
      eligible++;
  }
  if (!eligible) throw Error("KNOWLEDGE_NO_ELIGIBLE_SOURCES");
  return { count: manifest.length, eligible, manifestSha256: digest(manifestBytes) };
}
export async function preflight({
  directory = process.env.AZKAR_KNOWLEDGE_DIR,
  provider = process.env.AZKAR_AI_PROVIDER || "retrieval",
  model = process.env.AZKAR_OLLAMA_MODEL || "qwen3:4b",
  request = fetch,
} = {}) {
  if (!directory) throw Error("AZKAR_KNOWLEDGE_DIR_REQUIRED");
  const corpus = await verifyKnowledge(directory);
  const excelRequire = createRequire(require.resolve("exceljs/package.json"));
  const unzipper = excelRequire("unzipper/package.json").version;
  if (unzipper !== "0.12.5") throw Error("UNZIPPER_RELEASE_NOT_QUALIFIED");
  if (!["retrieval", "ollama", "groq"].includes(provider)) throw Error("AI_PROVIDER_INVALID");
  if (provider === "groq") throw Error("HOSTED_AI_REQUIRES_SEPARATE_QUALIFICATION");
  if (provider === "ollama") {
    const response = await request("http://127.0.0.1:11434/api/tags", {
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw Error("OLLAMA_NOT_READY");
    const data = await response.json();
    if (
      !Array.isArray(data.models) ||
      !data.models.some((m) => m.name === model || m.model === model)
    )
      throw Error("OLLAMA_MODEL_NOT_AVAILABLE");
  }
  return {
    status: "PASS",
    corpus,
    unzipper,
    provider,
    model: provider === "ollama" ? model : null,
    scope:
      "Local dependency and corpus readiness, not professional content review or full model inference",
  };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  preflight()
    .then((r) => console.log(JSON.stringify(r, null, 2)))
    .catch((e) => {
      console.error(
        "PREFLIGHT_FAILED",
        e instanceof Error && /^[A-Z_]+$/.test(e.message)
          ? e.message
          : e?.code || e?.name || "UNKNOWN",
      );
      process.exitCode = 1;
    });
}
