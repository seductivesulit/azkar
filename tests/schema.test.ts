import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((item) => {
    const file = path.join(dir, item.name);
    return item.isDirectory() ? sourceFiles(file) : /\.(ts|tsx|css|json)$/.test(file) ? [file] : [];
  });
}
describe("AZKAR engineering invariants", () => {
  it("uses no request-time schema DDL or obsolete product identifiers", () => {
    const invalid: string[] = [];
    for (const file of sourceFiles("src")) {
      const content = readFileSync(file, "utf8");
      if (/\bCREATE\s+(?:UNIQUE\s+)?(?:TABLE|INDEX)\s+IF\s+NOT\s+EXISTS\b/i.test(content))
        invalid.push(file + ": request-time schema DDL");
      if (/taqyid|tqyid|oyfqoywhroquvhrfsvni/i.test(content))
        invalid.push(file + ": obsolete product identifier");
    }
    expect(invalid).toEqual([]);
  });
  it("includes matching baseline tables in both database dialects", () => {
    const schema = readFileSync("prisma/schema.prisma", "utf8");
    const models = [...schema.matchAll(/^model\s+(\w+)\s*\{([\s\S]*?)^\}/gm)]
      .map((m) => m[2].match(/@@map\("([^"]+)"\)/)?.[1] ?? m[1])
      .sort();
    for (const dir of ["prisma", "prisma/postgresql"]) {
      const migrationRoot = path.join(dir, "migrations");
      const sql = readdirSync(migrationRoot, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((entry) => readFileSync(path.join(migrationRoot, entry.name, "migration.sql"), "utf8"))
        .join("\n");
      const tables = [...sql.matchAll(/CREATE TABLE "([^"]+)"/g)].map((m) => m[1]).sort();
      expect(tables).toEqual(models);
      expect((sql.match(/FOREIGN KEY/g) ?? []).length).toBeGreaterThanOrEqual(8);
    }
  });
});
