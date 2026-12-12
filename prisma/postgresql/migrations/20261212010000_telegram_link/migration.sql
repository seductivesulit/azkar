CREATE TABLE "AzkarTelegramChallenge" (
  "digest" TEXT NOT NULL PRIMARY KEY,
  "chatId" TEXT NOT NULL,
  "expiresAt" TEXT NOT NULL
);
CREATE UNIQUE INDEX "AzkarTelegramChallenge_chatId_key" ON "AzkarTelegramChallenge"("chatId");
CREATE TABLE "AzkarTelegramLink" (
  "chatId" TEXT NOT NULL PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "organizationId" TEXT NOT NULL,
  "linkedAt" TEXT NOT NULL,
  CONSTRAINT "AzkarTelegramLink_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "AzkarTelegramLink_userId_key" ON "AzkarTelegramLink"("userId");
