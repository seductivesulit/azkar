import { cookies } from "next/headers";
import { InvalidTokenError, verifyAccessToken, type AccessTokenClaims } from "./tokens";

/**
 * Session envelope contract reproduced from the live deployment.
 *
 * Observed behaviour (REA evidence, edition 3):
 *   - one cookie named `sb-<projectRef>-auth-token`
 *   - value = `base64-` + base64(JSON.stringify(session))
 *   - the server requires a strictly parseable payload carrying
 *     `access_token`, `refresh_token` and `expires_at`
 *   - `user`, `token_type` and `expires_in` are optional
 *   - a payload that fails to parse yields 401 AND an explicit cookie-clearing
 *     Set-Cookie; a structurally valid payload carrying an unusable JWT yields
 *     401 WITHOUT clearing the cookie
 */

export interface SessionIdentityData {
  email?: string;
  email_verified?: boolean;
  phone_verified?: boolean;
  sub?: string;
  [key: string]: unknown;
}

export interface SessionUser {
  id: string;
  aud: string;
  role: string;
  email: string;
  email_confirmed_at?: string | null;
  phone?: string | null;
  confirmed_at?: string | null;
  last_sign_in_at?: string | null;
  app_metadata: Record<string, unknown>;
  user_metadata: Record<string, unknown>;
  identities: Array<{ id: string; user_id: string; identity_data: SessionIdentityData }>;
  created_at: string;
  updated_at: string;
  is_anonymous: boolean;
}

export interface SessionEnvelope {
  access_token: string;
  token_type: string;
  expires_in: number;
  expires_at: number;
  refresh_token: string;
  user?: SessionUser;
  weak_password?: boolean;
}

export type EnvelopeDecodeResult =
  | { status: "ok"; envelope: SessionEnvelope }
  | { status: "malformed"; reason: string }
  | { status: "invalid_token"; reason: string };

const REQUIRED_FIELDS = ["access_token", "refresh_token", "expires_at"] as const;

export function sessionCookieName(): string {
  const projectRef = process.env.SUPABASE_PROJECT_REF ?? "oyfqoywhroquvhrfsvni";
  return `sb-${projectRef}-auth-token`;
}

export function sessionMaxAgeSeconds(): number {
  const configured = Number(process.env.SESSION_MAX_AGE_SECONDS ?? 34560000);
  return Number.isFinite(configured) && configured > 0 ? configured : 34560000;
}

export function usesLegacyCookieAttributes(): boolean {
  return process.env.SESSION_COOKIE_LEGACY_ATTRIBUTES === "true";
}

export function encodeSessionEnvelope(envelope: SessionEnvelope): string {
  return `base64-${Buffer.from(JSON.stringify(envelope), "utf8").toString("base64")}`;
}

export function decodeSessionEnvelope(value: string | undefined | null): EnvelopeDecodeResult {
  if (!value) return { status: "malformed", reason: "missing_cookie" };

  const payload = value.startsWith("base64-") ? value.slice(7) : value;
  let decoded: string;
  try {
    decoded = Buffer.from(payload, "base64").toString("utf8");
  } catch {
    return { status: "malformed", reason: "base64_decode_failed" };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(decoded);
  } catch {
    return { status: "malformed", reason: "invalid_json" };
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return { status: "malformed", reason: "not_an_object" };
  }

  const candidate = parsed as Record<string, unknown>;
  for (const field of REQUIRED_FIELDS) {
    if (candidate[field] === undefined || candidate[field] === null) {
      return { status: "malformed", reason: `missing_${field}` };
    }
  }

  if (typeof candidate.access_token !== "string" || typeof candidate.refresh_token !== "string" || typeof candidate.expires_at !== "number" || !Number.isFinite(candidate.expires_at) || candidate.access_token.length > 8192 || candidate.refresh_token.length > 512) return {status:"malformed",reason:"invalid_field_type"};
  return { status: "ok", envelope: candidate as unknown as SessionEnvelope };
}

export async function readSessionCookieValue(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(sessionCookieName())?.value;
}

export async function setSessionCookie(envelope: SessionEnvelope): Promise<void> {
  const cookieStore = await cookies();
  const maxAge = sessionMaxAgeSeconds();
  const expires = new Date(Date.now() + maxAge * 1000);
  const legacy = usesLegacyCookieAttributes();

  cookieStore.set({
    name: sessionCookieName(),
    value: encodeSessionEnvelope(envelope),
    path: "/",
    maxAge,
    expires,
    sameSite: "lax",
    httpOnly: !legacy,
    secure: legacy ? false : process.env.NODE_ENV === "production",
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set({
    name: sessionCookieName(),
    value: "",
    path: "/",
    maxAge: 0,
    expires: new Date(0),
    sameSite: "lax",
  });
}

export interface ResolvedSession {
  envelope: SessionEnvelope;
  claims: AccessTokenClaims;
}

export type SessionResolution =
  | { status: "authenticated"; session: ResolvedSession }
  | { status: "malformed"; reason: string }
  | { status: "invalid_token"; reason: string }
  | { status: "anonymous" };

export async function resolveSession(): Promise<SessionResolution> {
  const raw = await readSessionCookieValue();
  if (!raw) return { status: "anonymous" };

  const decoded = decodeSessionEnvelope(raw);
  if (decoded.status === "malformed") return { status: "malformed", reason: decoded.reason };
  if (decoded.status === "invalid_token") return { status: "invalid_token", reason: decoded.reason };

  try {
    const claims = await verifyAccessToken(decoded.envelope.access_token);
    const {findRefreshSession}=await import("./session-store");
    const stored=await findRefreshSession(decoded.envelope.refresh_token);
    if(!stored||stored.userId!==claims.sub||stored.revokedAt||stored.expiresAt.getTime()<=Date.now())return {status:"invalid_token",reason:"inactive_session"};
    return { status: "authenticated", session: { envelope: decoded.envelope, claims } };
  } catch (error) {
    const reason = error instanceof InvalidTokenError ? error.message : "token_verification_failed";
    return { status: "invalid_token", reason };
  }
}
