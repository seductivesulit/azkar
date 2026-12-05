import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const root = "C:/Users/Maverick/GHSC JAKIM/taqyid_web";
const skip = new Set([
  "node_modules",
  ".next",
  ".git",
  "prisma/dev.db",
  "out",
  "tsconfig.tsbuildinfo",
  // The manifest cannot hash itself.
  "DELIVERABLE_HASHES.txt",
]);

/** @type {{ rel: string; full: string }[]} */
const files = [];
walk(root, "");

function walk(dir, prefix) {
  const entries = fs
    .readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    if (skip.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) walk(full, rel);
    else files.push({ rel, full });
  }
}

const header = [
  "# Taqyid Web Platform - Deliverable SHA-256 Manifest",
  "# Project root: C:\\Users\\Maverick\\GHSC JAKIM\\taqyid_web",
  "# Generated: 2026-12-05",
  "# Format: <sha256>  <size-bytes>  <path-relative-to-project-root>",
  "# Excludes: node_modules, .next, prisma/dev.db, tsconfig.tsbuildinfo",
  "",
];

const lines = files.map(({ rel, full }) => {
  const hash = crypto.createHash("sha256").update(fs.readFileSync(full)).digest("hex");
  const size = fs.statSync(full).size;
  return `${hash}  ${size.toString().padStart(10)}  ${rel}`;
});

const out = path.join(root, "DELIVERABLE_HASHES.txt");
fs.writeFileSync(out, header.concat(lines).join("\n") + "\n");
console.log("files hashed:", files.length);
console.log("written:", out);
