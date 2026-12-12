import { NextResponse } from "next/server";
import { requireApiUser, type AuthenticatedContext } from "@/lib/auth/guard";
import { refreshSessionIfNeeded } from "@/lib/auth/issuer";
import { clearSessionCookie, resolveSession, setSessionCookie } from "@/lib/auth/session";

export interface ApiSession {
  context: AuthenticatedContext;
  organizationId: string;
  role: string;
}

export type ApiSessionResult =
  | { ok: true; session: ApiSession }
  | { ok: false; response: NextResponse };

/**
 * Resolves the caller and reproduces the observed failure semantics:
 * a malformed session payload clears the cookie, an unusable token does not.
 * A session that is close to expiry is refreshed server-side and the cookie
 * is re-issued with a rotated refresh token.
 */
export async function resolveApiSession(): Promise<ApiSessionResult> {
  const resolution = await resolveSession();

  if (resolution.status === "malformed") {
    await clearSessionCookie();
    return {
      ok: false,
      response: NextResponse.json({ error: "Authentication required" }, { status: 401 }),
    };
  }

  if (resolution.status === "invalid_token" || resolution.status === "anonymous") {
    return {
      ok: false,
      response: NextResponse.json({ error: "Authentication required" }, { status: 401 }),
    };
  }

  const guard = await requireApiUser();
  if (guard.status === "unauthorized") {
    if (guard.clearCookie) await clearSessionCookie();
    return { ok: false, response: NextResponse.json(guard.body, { status: 401 }) };
  }

  const refresh = await refreshSessionIfNeeded(
    resolution.session.envelope,
    guard.context.user,
    resolution.session.claims.exp ?? 0,
  );
  if (refresh.status === "failed")
    return {
      ok: false,
      response: NextResponse.json({ error: "Authentication required" }, { status: 401 }),
    };
  if (refresh.status === "refreshed") {
    await setSessionCookie(refresh.envelope);
  }

  return {
    ok: true,
    session: {
      context: guard.context,
      organizationId: guard.context.organizationId,
      role: guard.context.role,
    },
  };
}

export function apiError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}
