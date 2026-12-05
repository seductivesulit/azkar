import type { NextConfig } from "next";

/**
 * Security headers replicate the baseline observed on app.taqyid.cloud.
 * The Content-Security-Policy is nonce-based and therefore generated per
 * request in src/proxy.ts, which also forwards it on the request headers so
 * Next.js can attach the nonce to its own scripts and styles.
 */
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  serverExternalPackages: ["@prisma/client", "pdfkit", "exceljs", "docx", "jszip"],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
  async rewrites() {
    return [];
  },
  /*
   * `output: "standalone"` is deliberately NOT enabled.
   *
   * The standalone bundle does not carry the Prisma schema, so the SQLite
   * datasource (`file:./dev.db`, resolved relative to the schema directory)
   * and the `DATABASE_URL` in `.env` would not resolve when the server is
   * launched from `.next/standalone/`. It also makes `next start` warn that it
   * is incompatible, which is the command this project documents.
   *
   * Container deployments should therefore run `next start` against the full
   * `.next` directory (or switch the datasource to Postgres, where the
   * connection string is absolute and the schema location is irrelevant).
   */
};

export default nextConfig;
