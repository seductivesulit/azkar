import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import path from "node:path";
const root = process.cwd();
const systemNames = [
  "PATH",
  "Path",
  "SystemRoot",
  "WINDIR",
  "TEMP",
  "TMP",
  "USERPROFILE",
  "APPDATA",
  "LOCALAPPDATA",
  "COMSPEC",
  "PATHEXT",
  "PROCESSOR_ARCHITECTURE",
  "NUMBER_OF_PROCESSORS",
  "HOMEDRIVE",
  "HOMEPATH",
  "SYSTEMDRIVE",
];
const credentials = [
  "GROQ_API_KEY",
  "NVIDIA_API_KEY",
  "CLOUDFLARE_AI_TOKEN",
  "CLOUDFLARE_ACCOUNT_ID",
  "OPENROUTER_API_KEY",
  "TAVILY_API_KEY",
];
const flags = [
  "AZKAR_GROQ_FREE_ACCOUNT_VERIFIED",
  "AZKAR_NVIDIA_FREE_ACCOUNT_VERIFIED",
  "AZKAR_CLOUDFLARE_FREE_ACCOUNT_VERIFIED",
  "AZKAR_OPENROUTER_FREE_ACCOUNT_VERIFIED",
  "AZKAR_TAVILY_FREE_ACCOUNT_VERIFIED",
  "AZKAR_ENABLE_WEB_SEARCH",
  "AZKAR_OPERATIONAL_SOURCE_APPROVALS",
  "AZKAR_KNOWLEDGE_DIR",
];
const inherited = Object.fromEntries(
  [...systemNames, ...credentials, ...flags]
    .filter((k) => process.env[k] !== undefined)
    .map((k) => [k, process.env[k]]),
);
const env = {
  ...inherited,
  NODE_ENV: "production",
  DATABASE_URL: "file:" + path.join(root, "prisma", "uat.db").replaceAll("\\", "/"),
  AZKAR_DB_PROVIDER: "sqlite",
  AZKAR_DEPLOYED_AT: new Date().toISOString(),
  SESSION_SIGNING_SECRET: randomBytes(48).toString("hex"),
  AZKAR_KNOWLEDGE_DIR: inherited.AZKAR_KNOWLEDGE_DIR || path.resolve(root, "knowledge", "azkar"),
  AZKAR_SOURCE_ROOT: path.join(root, "no-originals"),
  AZKAR_SOURCE_REVIEW_ORGS: "",
  AZKAR_SEMANTIC: "0",
  AZKAR_AI_PROVIDER: "hybrid",
  AZKAR_AI_ENVIRONMENT: "uat",
  AZKAR_AI_EVALUATION_ENABLED: "1",
  AZKAR_ENABLE_GROQ: "1",
  AZKAR_ALLOW_DEMO_RESET: "0",
  AZKAR_PUBLIC_REFERENCES: "1",
};
console.log(
  JSON.stringify({
    port: 3262,
    mode: "hybrid",
    providerOrder: ["nvidia", "groq", "cloudflare", "openrouter", "ollama"],
    configured: {
      nvidia: !!env.NVIDIA_API_KEY && env.AZKAR_NVIDIA_FREE_ACCOUNT_VERIFIED === "1",
      groq: !!env.GROQ_API_KEY && env.AZKAR_GROQ_FREE_ACCOUNT_VERIFIED === "1",
      cloudflare:
        !!env.CLOUDFLARE_AI_TOKEN &&
        /^[a-f0-9]{32}$/i.test(env.CLOUDFLARE_ACCOUNT_ID || "") &&
        env.AZKAR_CLOUDFLARE_FREE_ACCOUNT_VERIFIED === "1",
      openrouter: !!env.OPENROUTER_API_KEY && env.AZKAR_OPENROUTER_FREE_ACCOUNT_VERIFIED === "1",
    },
  }),
);
const child = spawn(
  process.execPath,
  [path.resolve("node_modules/next/dist/bin/next"), "start", "-H", "127.0.0.1", "-p", "3262"],
  { env, stdio: "inherit", windowsHide: true },
);
child.on("exit", (code) => process.exit(code ?? 1));
