import type { Users } from "@prisma/client";
import { accessTokenTtlSeconds, signAccessToken } from "./tokens";
import {
  createRefreshToken,
  findRefreshSession,
  rotateRefreshSession,
  storeRefreshSession,
} from "./session-store";
import type { SessionEnvelope, SessionUser } from "./session";

export function toSessionUser(user: Users, now: string): SessionUser {
  return {
    id: user.id,
    aud: "authenticated",
    role: user.role ?? "COMPANY_USER",
    email: user.email ?? "",
    email_confirmed_at: null,
    phone: null,
    confirmed_at: null,
    last_sign_in_at: now,
    app_metadata: {
      provider: "email",
      providers: ["email"],
    },
    user_metadata: {
      name: user.name,
      firstName: user.firstName,
      department: user.department,
      is_halal_executive: user.isHalalExecutive === true,
      organization_id: user.organizationId,
    },
    identities: [
      {
        id: user.id,
        user_id: user.id,
        identity_data: {
          email: user.email ?? "",
          email_verified: true,
          phone_verified: false,
          sub: user.id,
        },
      },
    ],
    created_at: user.createdAt?.toISOString() ?? now,
    updated_at: user.updatedAt?.toISOString() ?? now,
    is_anonymous: false,
  };
}

export async function issueSessionForUser(
  user: Users,
  options: { weakPassword?: boolean } = {},
): Promise<SessionEnvelope> {
  const issuedAt = Math.floor(Date.now() / 1000);
  const accessToken = await signAccessToken(
    {
      sub: user.id,
      email: user.email ?? "",
      role: user.role ?? "COMPANY_USER",
      organization_id: user.organizationId,
    },
    issuedAt,
  );

  const refreshToken = createRefreshToken();
  await storeRefreshSession(user.id, refreshToken);

  const envelope: SessionEnvelope = {
    access_token: accessToken,
    token_type: "bearer",
    expires_in: accessTokenTtlSeconds(),
    expires_at: issuedAt + accessTokenTtlSeconds(),
    refresh_token: refreshToken,
    user: toSessionUser(user, new Date(issuedAt * 1000).toISOString()),
  };

  if (options.weakPassword) envelope.weak_password = true;

  return envelope;
}

const REFRESH_WINDOW_SECONDS = 60;

export type RefreshOutcome =
  | { status: "not_needed"; envelope: SessionEnvelope }
  | { status: "refreshed"; envelope: SessionEnvelope }
  | { status: "failed"; reason: string };

/**
 * Reproduces the observed server-side refresh: the browser never talks to the
 * identity provider, the API route refreshes the stored refresh token and
 * re-issues the cookie. The refresh token rotates on every refresh.
 */
export async function refreshSessionIfNeeded(
  envelope: SessionEnvelope,
  user: Users,
  verifiedExpiry: number,
): Promise<RefreshOutcome> {
  const secondsRemaining = verifiedExpiry - Math.floor(Date.now() / 1000);
  if (secondsRemaining > REFRESH_WINDOW_SECONDS) {
    return { status: "not_needed", envelope };
  }

  const stored = await findRefreshSession(envelope.refresh_token);
  if (!stored || stored.userId !== user.id)
    return { status: "failed", reason: "refresh_token_not_found" };
  if (stored.revokedAt) return { status: "failed", reason: "refresh_token_revoked" };
  if (stored.expiresAt.getTime() < Date.now())
    return { status: "failed", reason: "refresh_token_expired" };

  const issuedAt = Math.floor(Date.now() / 1000);
  const accessToken = await signAccessToken(
    {
      sub: stored.userId,
      email: user.email ?? "",
      role: user.role ?? "COMPANY_USER",
      organization_id: user.organizationId,
    },
    issuedAt,
  );

  const nextRefreshToken = createRefreshToken();
  try {
    await rotateRefreshSession(stored, nextRefreshToken);
  } catch {
    return { status: "failed", reason: "refresh_conflict" };
  }

  return {
    status: "refreshed",
    envelope: {
      access_token: accessToken,
      token_type: envelope.token_type || "bearer",
      expires_in: accessTokenTtlSeconds(),
      expires_at: issuedAt + accessTokenTtlSeconds(),
      refresh_token: nextRefreshToken,
      user: toSessionUser(user, new Date(issuedAt * 1000).toISOString()),
    },
  };
}
