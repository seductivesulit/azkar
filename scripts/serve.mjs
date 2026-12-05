import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Starts the production server as a detached process so it survives the
 * session that launched it. `npm start` runs `next start` in the foreground
 * and is the right command for CI and for a normal developer shell; this
 * script is for keeping the platform up independently of the shell.
 *
 * Usage:
 *   node scripts/serve.mjs          # start detached
 *   node scripts/serve.mjs --stop   # stop the detached instance
 */

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = process.env.PORT ?? "3111";
const logFile = path.join(root, ".next", "server.log");
const pidFile = path.join(root, ".next", "server.pid");

function stop() {
  if (!fs.existsSync(pidFile)) {
    console.log("No detached instance recorded.");
    return;
  }
  const pid = Number(fs.readFileSync(pidFile, "utf8").trim());
  try {
    process.kill(pid);
    console.log(`Stopped detached instance (pid ${pid}).`);
  } catch {
    console.log(`Process ${pid} was not running.`);
  }
  fs.rmSync(pidFile, { force: true });
}

if (process.argv.includes("--stop")) {
  stop();
  process.exit(0);
}

if (fs.existsSync(pidFile)) {
  const pid = Number(fs.readFileSync(pidFile, "utf8").trim());
  try {
    process.kill(pid, 0);
    console.log(`Already running (pid ${pid}) on http://127.0.0.1:${port}.`);
    process.exit(0);
  } catch {
    fs.rmSync(pidFile, { force: true });
  }
}

fs.mkdirSync(path.dirname(logFile), { recursive: true });
const out = fs.openSync(logFile, "a");
const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");

const child = spawn(process.execPath, [nextBin, "start"], {
  cwd: root,
  detached: true,
  stdio: ["ignore", out, out],
  env: { ...process.env, PORT: port, NODE_ENV: "production" },
});
child.unref();

fs.writeFileSync(pidFile, String(child.pid));
console.log(`taqyid-web started detached on http://127.0.0.1:${port} (pid ${child.pid}).`);
console.log(`Logs: ${logFile}`);
console.log(`Stop:  node scripts/serve.mjs --stop`);
