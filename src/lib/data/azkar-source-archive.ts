import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
const folders = new Set(["FHCB", "jakim ms standards 2026", "Jakim Training", "jkm"]);
const permitted = new Set([
  ".pdf",
  ".txt",
  ".md",
  ".docx",
  ".pptx",
  ".xlsx",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
]);
export type ArchiveItem = {
  source: string;
  sha256: string;
  bytes: number;
  duplicateOf?: string | null;
};
type Inventory = {
  files: number;
  unique: number;
  inventory: ArchiveItem[];
  results: { source: string; status: string; id: string }[];
};
export function originalAccess(org: string) {
  return Boolean(
    process.env.AZKAR_SOURCE_ROOT &&
      process.env.AZKAR_SOURCE_REVIEW_ORGS?.split(",")
        .map((x) => x.trim())
        .includes(org),
  );
}
export async function sourceInventory(): Promise<Inventory> {
  const dir = process.env.AZKAR_KNOWLEDGE_DIR || path.join(process.cwd(), "knowledge", "azkar");
  try {
    const v = JSON.parse(await fs.readFile(path.join(dir, "import-report.json"), "utf8"));
    if (!Array.isArray(v.inventory) || v.inventory.length > 10000 || !Array.isArray(v.results))
      throw Error();
    return v;
  } catch {
    return { files: 0, unique: 0, inventory: [], results: [] };
  }
}
export function availableOriginal(item: ArchiveItem) {
  return (
    typeof item.source === "string" &&
    /^[a-f0-9]{64}$/.test(item.sha256) &&
    Number.isSafeInteger(item.bytes) &&
    item.bytes > 0 &&
    item.bytes <= 100 * 1024 * 1024 &&
    permitted.has(path.extname(item.source).toLowerCase())
  );
}
function inside(root: string, file: string) {
  const relative = path.relative(root, file);
  return relative !== "" && !relative.startsWith("..") && !path.isAbsolute(relative);
}
export async function originalSource(org: string, digest: string) {
  if (!originalAccess(org) || !/^[a-f0-9]{64}$/.test(digest)) return null;
  const item = (await sourceInventory()).inventory.find(
    (x) => x.sha256 === digest && availableOriginal(x),
  );
  if (!item) return null;
  const parts = item.source.split("/");
  if (
    parts.length < 2 ||
    !folders.has(parts[0]) ||
    parts.some((p) => !p || p === "." || p === ".." || /[\\:\u0000-\u001f]/.test(p))
  )
    return null;
  try {
    const root = await fs.realpath(process.env.AZKAR_SOURCE_ROOT!),
      folder = await fs.realpath(path.join(root, parts[0])),
      file = await fs.realpath(path.join(folder, ...parts.slice(1)));
    if (!inside(root, folder) || !inside(folder, file)) return null;
    const stat = await fs.stat(file);
    if (!stat.isFile() || stat.size !== item.bytes) return null;
    const bytes = await fs.readFile(file);
    if (bytes.length !== item.bytes || createHash("sha256").update(bytes).digest("hex") !== digest)
      return null;
    return { bytes, name: path.basename(file) };
  } catch {
    return null;
  }
}
