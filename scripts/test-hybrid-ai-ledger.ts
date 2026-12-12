import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { createAiLedger } from "../src/lib/ai/orchestration/quota-store";
async function main() {
  const url = process.env.DATABASE_URL || "";
  const isolated =
    url === "file:./dev.db" ||
    /^postgresql:\/\/azkar_ci:[^@]+@127\.0\.0\.1:5432\/azkar_ci$/.test(url);
  if (process.env.CI !== "true" || process.env.AZKAR_LEDGER_TEST !== "1" || !isolated)
    throw Error("Isolated CI fixture required");
  const db = new PrismaClient(),
    id = "test-ledger-" + randomUUID(),
    a = id + ":minute",
    b = id + ":day";
  const { reserveQuota } = createAiLedger(db);
  const item = (bucket: string, amount: number, limit = 10) => ({
    bucket,
    window: 1,
    amount,
    limit,
  });
  try {
    assert(await reserveQuota([item(a, 6), item(b, 6)]));
    assert.equal(await reserveQuota([item(a, 1), item(b, 5)]), false);
    const rows = await db.$queryRaw<
      { bucket: string; amount: number }[]
    >`SELECT "bucket","amount" FROM "AzkarAiQuotaV1" WHERE "bucket" IN (${a},${b}) ORDER BY "bucket"`;
    assert.equal(rows.length, 2);
    assert(
      rows.every((r) => Number(r.amount) === 6),
      "Failed transaction must roll back all buckets",
    );
    const second = createAiLedger(db);
    assert(await second.reserveQuota([item(a, 4), item(b, 4)]));
    assert.equal(await reserveQuota([item(a, 1), item(b, 1)]), false);
    assert.equal(await reserveQuota([item(a, 11)]), false);
    const final = await db.$queryRaw<
      { amount: number }[]
    >`SELECT "amount" FROM "AzkarAiQuotaV1" WHERE "bucket" IN (${a},${b})`;
    assert(final.every((r) => Number(r.amount) === 10));
    console.log(
      "PASS persistent AI quota ledger, exact caps, atomic multi-bucket rollback and independent store instance",
    );
  } finally {
    await db.$executeRaw`DELETE FROM "AzkarAiQuotaV1" WHERE "bucket" IN (${a},${b})`;
    await db.$disconnect();
  }
}
main().catch((e) => {
  console.error(e instanceof Error ? e.message : "Ledger test failed");
  process.exitCode = 1;
});
