// Schema-only migration inventory: no reads of user data, environment secrets or cloud keys.
import { readFileSync } from "node:fs";
const schema = readFileSync("prisma/schema.prisma", "utf8");
const modelNames = [...schema.matchAll(/^model (\w+) \{/gm)].map((m) => m[1]);
const models = [...schema.matchAll(/^model (\w+) \{([\s\S]*?)^\}/gm)].map((m) => {
  const fields = m[2]
    .split("\n")
    .map((s) => s.trim())
    .filter((s) => /^\w+\s+\w+/.test(s) && !s.startsWith("//"))
    .map((s) => {
      const [name, type] = s.split(/\s+/);
      return {
        name,
        type,
        relation: modelNames.includes(type.replace(/[?\[\]]/g, "")),
        foreignKey: s.includes("@relation("),
      };
    });
  return {
    model: m[1],
    table: m[2].match(/@@map\("([^"]+)"\)/)?.[1] || m[1],
    tenantField: fields.some((f) => f.name === "organizationId") ? "organizationId" : null,
    fields,
    target: "UNMAPPED",
    qualification: "PENDING",
  };
});
const rawTables = [];
console.log(
  JSON.stringify(
    {
      schemaVersion: 1,
      source: "Canonical Prisma schema",
      models: models.length,
      rawTables: rawTables.length,
      inventory: models,
      raw: rawTables,
      warning:
        "Schema inventory only. Relationships, identity, tenant permissions, consistency and migration reconciliation remain unqualified.",
    },
    null,
    2,
  ),
);
