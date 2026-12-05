import next from "eslint-config-next";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

/**
 * ESLint 9 flat configuration for the Taqyid reconstruction.
 *
 * `eslint-config-next` 16 ships flat-config arrays (one per entry point), so
 * the Next.js base rules, the Core Web Vitals additions and the TypeScript
 * rules are composed by spreading them in order.
 */
const config = [
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "out/**",
      "next-env.d.ts",
      "prisma/dev.db",
      "public/**",
    ],
  },
  ...next,
  ...nextCoreWebVitals,
  ...nextTypescript,
];

export default config;
