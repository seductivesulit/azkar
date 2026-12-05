import { redirect } from "next/navigation";
import type { Users } from "@prisma/client";
import { prisma } from "@/lib/db";
import { resolveSession, type SessionResolution } from "./session";

export interface AuthenticatedContext {
  user: Users;
  organizationId: string;
  role: string;
}

export async function getSession(): Promise<SessionResolution> {
  return resolveSession();
}

export async function getAuthenticatedContext(): Promise<AuthenticatedContext | null> {
  const resolution = await resolveSession();
  if (resolution.status !== "authenticated") return null;

  const user = await prisma.users.findUnique({ where: { id: resolution.session.claims.sub } });
  if (!user || user.isActive === false || user.deletedAt !== null) return null;

  return {
    user,
    organizationId: user.organizationId ?? "",
    role: user.role ?? "COMPANY_USER",
  };
}

/** Server-component guard: redirects to the login page when unauthenticated. */
export async function requireUser(redirectTo?: string): Promise<AuthenticatedContext> {
  const context = await getAuthenticatedContext();
  if (!context) {
    const target = redirectTo ?? "/dashboard";
    redirect(`/login?redirectTo=${encodeURIComponent(target)}`);
  }
  return context;
}

export interface ApiAuthResult {
  status: "authenticated";
  context: AuthenticatedContext;
  setCookie: () => Promise<void>;
}

/**
 * Route-handler guard that reproduces the observed failure semantics:
 *   - malformed session payload -> 401 and an explicit cookie-clearing Set-Cookie
 *   - structurally valid payload with an unusable token -> 401, cookie untouched
 *   - expired session -> server-side refresh, then 200 with a re-issued cookie
 */
export async function requireApiUser(): Promise<
  | { status: "ok"; context: AuthenticatedContext }
  | { status: "unauthorized"; clearCookie: boolean; body: { error: string } }
> {
  const resolution = await resolveSession();

  if (resolution.status === "malformed") {
    return {
      status: "unauthorized",
      clearCookie: true,
      body: { error: "Authentication required" },
    };
  }

  if (resolution.status === "invalid_token") {
    return {
      status: "unauthorized",
      clearCookie: false,
      body: { error: "Authentication required" },
    };
  }

  if (resolution.status === "anonymous") {
    return {
      status: "unauthorized",
      clearCookie: false,
      body: { error: "Authentication required" },
    };
  }

  const user = await prisma.users.findUnique({ where: { id: resolution.session.claims.sub } });
  if (!user || user.isActive === false || user.deletedAt !== null) {
    return {
      status: "unauthorized",
      clearCookie: false,
      body: { error: "Authentication required" },
    };
  }

  return {
    status: "ok",
    context: { user, organizationId: user.organizationId ?? "", role: user.role ?? "COMPANY_USER" },
  };
}
