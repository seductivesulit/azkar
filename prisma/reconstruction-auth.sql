-- AZKAR local authentication persistence.
--
-- The production deployment delegated session persistence to Supabase Auth, so
-- no equivalent table exists among the 78 recovered Prisma models. The
-- reconstruction needs somewhere to store hashed refresh tokens in order to
-- reproduce the observed server-side refresh and refresh-token rotation.
--
-- This table is intentionally separate from prisma/schema.prisma so the
-- reconstructed data model stays byte-faithful to the recovered evidence.
CREATE TABLE IF NOT EXISTS "TqyidRefreshSession" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "userId" TEXT NOT NULL,
  "tokenHash" TEXT NOT NULL,
  "issuedAt" TEXT NOT NULL,
  "expiresAt" TEXT NOT NULL,
  "revokedAt" TEXT,
  "rotatedTo" TEXT
);

CREATE UNIQUE INDEX IF NOT EXISTS "TqyidRefreshSession_tokenHash_key" ON "TqyidRefreshSession" ("tokenHash");
CREATE INDEX IF NOT EXISTS "TqyidRefreshSession_userId_idx" ON "TqyidRefreshSession" ("userId");

-- AZKAR local authentication persistence.
--
-- The recovered `Users` model has no credential column because the production
-- deployment delegated password storage to Supabase Auth. The reconstruction
-- needs a local credential store to exercise the observed login contract.
CREATE TABLE IF NOT EXISTS "TqyidCredential" (
  "userId" TEXT PRIMARY KEY NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL
);
