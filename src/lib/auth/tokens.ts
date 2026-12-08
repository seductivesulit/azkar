import { SignJWT, jwtVerify } from "jose";

const ALGORITHM = "HS256";
const ACCESS_TOKEN_TTL_SECONDS = 3600;
const ISSUER = "azkar-web";
const AUDIENCE = "azkar-web";

export interface AccessTokenClaims {
  sub: string;
  exp?: number;
  email: string;
  role: string;
  organization_id: string | null;
  aal: "aal1";
  amr: { method: string; timestamp: number }[];
}

export class InvalidTokenError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidTokenError";
  }
}

function signingKey(): Uint8Array {
  const secret = process.env.SESSION_SIGNING_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "SESSION_SIGNING_SECRET must be set to at least 32 characters before sessions can be issued.",
    );
  }
  return new TextEncoder().encode(secret);
}

export async function signAccessToken(
  claims: Omit<AccessTokenClaims, "aal" | "amr">,
  issuedAtSeconds = Math.floor(Date.now() / 1000),
): Promise<string> {
  return new SignJWT({
    email: claims.email,
    role: claims.role,
    organization_id: claims.organization_id,
    aal: "aal1",
    amr: [{ method: "password", timestamp: issuedAtSeconds }],
  })
    .setProtectedHeader({ alg: ALGORITHM })
    .setSubject(claims.sub)
    .setIssuedAt(issuedAtSeconds)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setExpirationTime(issuedAtSeconds + ACCESS_TOKEN_TTL_SECONDS)
    .sign(signingKey());
}

export async function verifyAccessToken(token: string): Promise<AccessTokenClaims> {
  try {
    const { payload } = await jwtVerify(token, signingKey(), {
      issuer: ISSUER,
      audience: AUDIENCE,
      algorithms: [ALGORITHM],
      requiredClaims: ["sub", "exp", "iat"],
    });
    if (!payload.sub) throw new InvalidTokenError("Access token has no subject");
    return {
      sub: payload.sub,
      exp: payload.exp,
      email: String(payload.email ?? ""),
      role: String(payload.role ?? "COMPANY_USER"),
      organization_id: payload.organization_id ? String(payload.organization_id) : null,
      aal: (payload.aal as "aal1") ?? "aal1",
      amr: (payload.amr as AccessTokenClaims["amr"]) ?? [],
    };
  } catch (error) {
    if (error instanceof InvalidTokenError) throw error;
    throw new InvalidTokenError(
      error instanceof Error ? error.message : "Token verification failed",
    );
  }
}

export function accessTokenTtlSeconds(): number {
  return ACCESS_TOKEN_TTL_SECONDS;
}
