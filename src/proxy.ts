import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_PATHS = [
  "/",
  "/login",
  "/signup",
  "/signup/complete",
  "/forgot-password",
  "/reset-password",
  "/mfa",
  "/accept-invitation",
  "/help",
  "/help/faq",
  "/help/guides",
  "/help/contact",
  "/help/changelog",
];

const PUBLIC_PREFIXES = [
  "/invite/",
  "/verify/",
  "/register/",
  "/s/",
  "/readiness/r/",
  "/help/guides/",
  "/api/health",
  "/api/auth/login",
  "/api/auth/logout",
];

function isPublic(pathname: string): boolean {
  if (PUBLIC_PATHS.includes(pathname)) return true;
  return PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

/**
 * Builds the per-request Content-Security-Policy. The nonce is forwarded on
 * the request headers so Next.js attaches it to the framework scripts and
 * styles it renders; `'self'` stays in `script-src` so prerendered pages,
 * which cannot carry a request nonce, keep loading their bundles.
 */
function buildContentSecurityPolicy(nonce: string, isSecureRequest: boolean): string {
  const scriptSources = [
    "'self'",
    `'nonce-${nonce}'`,
    ...(process.env.NODE_ENV === "development" ? ["'unsafe-eval'"] : []),
  ];

  return [
    "default-src 'self'",
    `script-src ${scriptSources.join(" ")}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isSecureRequest ? ["upgrade-insecure-requests"] : []),
  ].join("; ");
}

/**
 * Reproduces the observed protection model: an unauthenticated request to a
 * protected page is answered with a 307 redirect to
 * `/login?redirectTo=<encoded target>`. API routes are left alone so they can
 * answer with the observed 401 payloads instead of a redirect.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const nonce = btoa(crypto.randomUUID());
  const isSecureRequest =
    request.nextUrl.protocol === "https:" || request.headers.get("x-forwarded-proto") === "https:";
  const policy = buildContentSecurityPolicy(nonce, isSecureRequest);
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", policy);

  const passThrough = () => NextResponse.next({ request: { headers: requestHeaders } });

  let response: NextResponse;

  if (pathname.startsWith("/api/") || isPublic(pathname)) {
    response = passThrough();
  } else {
    const cookieName = `sb-${process.env.SUPABASE_PROJECT_REF ?? "oyfqoywhroquvhrfsvni"}-auth-token`;
    const hasSession = Boolean(request.cookies.get(cookieName)?.value);

    if (!hasSession) {
      const redirectTo = `${pathname}${search}`;
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.search = `?redirectTo=${encodeURIComponent(redirectTo)}`;
      response = NextResponse.redirect(loginUrl, 307);
    } else {
      response = passThrough();
    }
  }

  response.headers.set("Content-Security-Policy", policy);
  if(pathname.startsWith("/api/")||!isPublic(pathname)||pathname.startsWith("/readiness/")||pathname.startsWith("/verify/")||pathname.startsWith("/invite/")||pathname.startsWith("/register/")||pathname.startsWith("/s/"))response.headers.set("Cache-Control","no-store");
  response.headers.set("Referrer-Policy","no-referrer");
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff2)$).*)",
  ],
};
