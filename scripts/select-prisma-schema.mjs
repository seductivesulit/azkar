import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
const provider = process.env.AZKAR_DB_PROVIDER || "sqlite";
if (!["sqlite", "postgresql"].includes(provider)) throw Error("Unsupported AZKAR_DB_PROVIDER");
const url = process.env.DATABASE_URL || "";
if (provider === "postgresql" && !/^postgres(?:ql)?:\/\//.test(url))
  throw Error("PostgreSQL DATABASE_URL required");
if (provider === "sqlite" && url && !url.startsWith("file:"))
  throw Error("SQLite provider requires file DATABASE_URL");
if (process.env.VERCEL && provider === "sqlite")
  throw Error("Persistent PostgreSQL required for Vercel");
let schema = "prisma/schema.prisma";
if (provider === "postgresql") {
  schema = "prisma/postgresql/schema.prisma";
  mkdirSync("prisma/postgresql", { recursive: true });
  const source = readFileSync("prisma/schema.prisma", "utf8");
  const converted = source.replace(/provider\s*=\s*"sqlite"/, 'provider = "postgresql"');
  if (converted === source) throw Error("Canonical provider not found");
  writeFileSync(schema, converted);
}
const args = process.argv.slice(2);
if (!args.length) throw Error("Prisma command required");
const result = spawnSync(
  process.execPath,
  [path.resolve("node_modules/prisma/build/index.js"), ...args, "--schema", schema],
  { stdio: "inherit" },
);
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
