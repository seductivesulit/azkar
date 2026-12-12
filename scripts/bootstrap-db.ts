import { spawnSync } from "node:child_process";
// Compatibility entry point: use version-controlled Prisma migrations.
const result = spawnSync(
  process.execPath,
  ["scripts/select-prisma-schema.mjs", "migrate", "deploy"],
  { stdio: "inherit" },
);
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
