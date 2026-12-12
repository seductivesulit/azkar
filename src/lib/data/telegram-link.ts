import { createHash, randomBytes } from "node:crypto";
import { prisma } from "../db";
import { can } from "../domain/rbac";

const digest = (code: string) => createHash("sha256").update(code).digest("hex");
const validChat = (id: string) => /^[1-9]\d{0,18}$/.test(id);
const now = () => new Date().toISOString();
export async function createLinkCode(chatId: string) {
  if (!validChat(chatId)) throw Error("Invalid chat");
  const code = randomBytes(16).toString("hex");
  await prisma.$transaction(async (tx) => {
    if (await tx.azkarTelegramLink.findUnique({ where: { chatId } })) throw Error("Already linked");
    await tx.azkarTelegramChallenge.deleteMany({ where: { expiresAt: { lte: now() } } });
    await tx.azkarTelegramChallenge.upsert({
      where: { chatId },
      create: {
        chatId,
        digest: digest(code),
        expiresAt: new Date(Date.now() + 300000).toISOString(),
      },
      update: { digest: digest(code), expiresAt: new Date(Date.now() + 300000).toISOString() },
    });
  });
  return code;
}
export async function redeemLinkCode(userId: string, org: string, code: string) {
  if (!/^[a-f0-9]{32}$/.test(code)) throw Error("Invalid or expired code");
  return prisma.$transaction(async (tx) => {
    const user = await tx.users.findFirst({
      where: { id: userId, organizationId: org, isActive: true, deletedAt: null },
    });
    if (!org || !user || !can(user.role, "dashboard:view")) throw Error("Account unavailable");
    const row = await tx.azkarTelegramChallenge.findUnique({ where: { digest: digest(code) } });
    if (!row || row.expiresAt <= now()) throw Error("Invalid or expired code");
    if (
      (await tx.azkarTelegramLink.findUnique({ where: { userId } })) ||
      (await tx.azkarTelegramLink.findUnique({ where: { chatId: row.chatId } }))
    )
      throw Error("Unlink existing account first");
    const used = await tx.azkarTelegramChallenge.deleteMany({
      where: { digest: row.digest, expiresAt: { gt: now() } },
    });
    if (used.count !== 1) throw Error("Invalid or expired code");
    await tx.azkarTelegramLink.create({
      data: { chatId: row.chatId, userId, organizationId: org, linkedAt: now() },
    });
  });
}
export async function unlinkChat(chatId: string) {
  await prisma.$transaction([
    prisma.azkarTelegramChallenge.deleteMany({ where: { chatId } }),
    prisma.azkarTelegramLink.deleteMany({ where: { chatId } }),
  ]);
}
export async function unlinkUser(userId: string) {
  await prisma.azkarTelegramLink.deleteMany({ where: { userId } });
}
export async function linkStatus(userId: string, org: string) {
  return !!(await prisma.azkarTelegramLink.findFirst({
    where: { userId, organizationId: org },
    select: { chatId: true },
  }));
}
export async function linkedSummary(chatId: string) {
  return prisma.$transaction(async (tx) => {
    const link = await tx.azkarTelegramLink.findUnique({ where: { chatId } });
    if (!link) return null;
    const user = await tx.users.findFirst({
      where: {
        id: link.userId,
        organizationId: link.organizationId,
        isActive: true,
        deletedAt: null,
      },
    });
    if (!user || !can(user.role, "dashboard:view")) return null;
    const organization = await tx.organizations.findUnique({
      where: { id: link.organizationId },
      select: { id: true },
    });
    if (!organization) return null;
    // Personal counts only. Never return identities, organization names, task titles, evidence, or exam scores.
    const [units, tasks, assigned] = await Promise.all([
      tx.azkarLearningProgress.count({
        where: { userId: user.id, organizationId: link.organizationId },
      }),
      tx.azkarTask.count({ where: { userId: user.id, organizationId: link.organizationId } }),
      tx.azkarTeamTask.count({ where: { org: link.organizationId, ownerId: user.id } }),
    ]);
    return { units, tasks, assigned };
  });
}
