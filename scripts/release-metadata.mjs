import { pathToFileURL } from "node:url";
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { randomUUID, createHash } from "node:crypto";
const commitPattern = /^[a-f0-9]{40}$/;
export function releaseMetadata({
  version,
  commit,
  buildId,
  builtAt,
  schemaDigest,
  sourceVerified,
}) {
  if (
    !/^\d+\.\d+\.\d+$/.test(version) ||
    !commitPattern.test(commit) ||
    !/^[a-f0-9-]{36}$/.test(buildId) ||
    !Number.isFinite(Date.parse(builtAt)) ||
    !/^[a-f0-9]{64}$/.test(schemaDigest)
  )
    throw Error("Invalid release metadata");
  return {
    version,
    commit,
    buildId,
    builtAt,
    schemaDigest,
    sourceVerified: sourceVerified === true,
  };
}
export function generate() {
  let commit,
    sourceVerified = false;
  try {
    commit = execFileSync("git", ["rev-parse", "HEAD"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    sourceVerified =
      execFileSync("git", ["status", "--porcelain", "--untracked-files=no"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      }).trim() === "";
  } catch {
    commit = process.env.AZKAR_BUILD_COMMIT || "0".repeat(40);
  }
  const version = JSON.parse(readFileSync("package.json", "utf8")).version;
  const schemaDigest = createHash("sha256")
    .update(readFileSync("prisma/schema.prisma"))
    .digest("hex");
  const result = releaseMetadata({
    version,
    commit,
    buildId: randomUUID(),
    builtAt: new Date().toISOString(),
    schemaDigest,
    sourceVerified,
  });
  writeFileSync("src/lib/generated/release-metadata.json", JSON.stringify(result, null, 2) + "\n");
  console.log(
    "Build identity " +
      result.buildId +
      " commit " +
      result.commit +
      " verified " +
      result.sourceVerified,
  );
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) generate();
