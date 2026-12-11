import assert from "node:assert/strict";
import { prisma } from "../src/lib/db";
import {
  createLinkCode,
  redeemLinkCode,
  linkedSummary,
  linkStatus,
  unlinkChat,
  unlinkUser,
} from "../src/lib/data/telegram-link";
import { createHash } from "node:crypto";

async function main() {
  if (
    !process.env.DATABASE_URL?.endsWith("/telegram-acceptance.db") &&
    process.env.DATABASE_URL !== "file:./telegram-acceptance.db"
  )
    throw Error("Synthetic fixture database required");
  const a = "telegram-fixture-org-a",
    b = "telegram-fixture-org-b",
    u = "telegram-fixture-user-a",
    v = "telegram-fixture-user-b";
  const chat = "9876543210",
    other = "9876543211";
  await prisma.organizations.createMany({
    data: [
      { id: a, name: "Synthetic A" },
      { id: b, name: "Synthetic B" },
    ],
  });
  await prisma.users.createMany({
    data: [
      { id: u, organizationId: a, role: "ADMIN", isActive: true },
      { id: v, organizationId: b, role: "ADMIN", isActive: true },
    ],
  });
  const code = await createLinkCode(chat);
  assert.match(code, /^[a-f0-9]{32}$/);
  const stored = await prisma.azkarTelegramChallenge.findUnique({ where: { chatId: chat } });
  assert.equal(stored?.digest, createHash("sha256").update(code).digest("hex"));
  assert.notEqual(stored?.digest, code);
  await assert.rejects(() => redeemLinkCode(u, b, code));
  await redeemLinkCode(u, a, code);
  await assert.rejects(() => redeemLinkCode(v, b, code));
  assert.equal(await linkStatus(u, a), true);
  assert.equal(await linkStatus(u, b), false);
  await prisma.azkarTask.createMany({
    data: [
      {
        id: "fixture-task-a",
        organizationId: a,
        userId: u,
        title: "Synthetic",
        dueDate: "",
        priority: "low",
        status: "todo",
        createdAt: new Date().toISOString(),
      },
      {
        id: "fixture-task-b",
        organizationId: b,
        userId: v,
        title: "Synthetic",
        dueDate: "",
        priority: "low",
        status: "todo",
        createdAt: new Date().toISOString(),
      },
    ],
  });
  assert.deepEqual(await linkedSummary(chat), { units: 0, tasks: 1, assigned: 0 });
  assert.equal(await linkedSummary(other), null);
  await prisma.users.update({ where: { id: u }, data: { isActive: false } });
  assert.equal(await linkedSummary(chat), null);
  await prisma.users.update({ where: { id: u }, data: { isActive: true, organizationId: b } });
  assert.equal(await linkedSummary(chat), null);
  await prisma.users.update({ where: { id: u }, data: { organizationId: a } });
  await unlinkUser(u);
  assert.equal(await linkedSummary(chat), null);
  const exp = await createLinkCode(chat);
  await prisma.azkarTelegramChallenge.update({
    where: { chatId: chat },
    data: { expiresAt: "2000-01-01T00:00:00.000Z" },
  });
  await assert.rejects(() => redeemLinkCode(u, a, exp));
  const c = await createLinkCode(chat);
  await redeemLinkCode(u, a, c);
  await unlinkChat(chat);
  assert.equal(await linkedSummary(chat), null);
  console.log(
    "PASS one-time pairing, digest-only storage, expiry, replay rejection, tenant isolation, disabled-account and membership checks, web and chat revocation",
  );
}
main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
