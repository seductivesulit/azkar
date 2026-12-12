import http from "node:http";
import { randomBytes, timingSafeEqual, createHash } from "node:crypto";
import { writeFileSync, existsSync, readFileSync } from "node:fs";
const file = "staging-access.local.txt";
const password = existsSync(file)
  ? readFileSync(file, "utf8").trim()
  : randomBytes(24).toString("base64url");
if (!existsSync(file)) writeFileSync(file, password, { mode: 0o600, flag: "wx" });
if (!/^[A-Za-z0-9_-]{32}$/.test(password)) throw Error("Invalid staging access secret");
const hash = (v) => createHash("sha256").update(v).digest();
const expected = hash("Basic " + Buffer.from("azkar-uat:" + password).toString("base64"));
const blocked = new Map();
const drop = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
  "authorization",
  "x-forwarded-host",
  "x-forwarded-proto",
  "x-forwarded-for",
  "forwarded",
]);
const server = http.createServer((req, res) => {
  const host = req.headers.host || "";
  if (
    !(
      /^(?:[a-z0-9-]+\.trycloudflare\.com|127\.0\.0\.1:3263)$/.test(host) ||
      host === "azkar-platform.seductivesulit.workers.dev"
    ) ||
    !req.url?.startsWith("/") ||
    req.url.startsWith("//")
  ) {
    res.writeHead(400);
    res.end("Invalid request");
    return;
  }
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  const auth = typeof req.headers.authorization === "string" ? req.headers.authorization : "";
  const ip = String(req.headers["cf-connecting-ip"] || req.socket.remoteAddress || "unknown").slice(
      0,
      100,
    ),
    minute = Math.floor(Date.now() / 60000);
  if (!timingSafeEqual(hash(auth), expected)) {
    if (blocked.size > 2000)
      for (const [k, v] of blocked) if (v.minute !== minute) blocked.delete(k);
    if (blocked.size >= 2000 && !blocked.has(ip)) {
      res.writeHead(429);
      res.end("Try later");
      return;
    }
    const old = blocked.get(ip),
      count = old?.minute === minute ? old.count + 1 : 1;
    blocked.set(ip, { minute, count });
    res.writeHead(count > 8 ? 429 : 401, {
      "WWW-Authenticate": 'Basic realm="AZKAR private staging", charset="UTF-8"',
    });
    res.end("Private AZKAR staging");
    return;
  }
  if (/^\/api\/auth\/(?:signup|forgot-password|reset-password)(?:\/|$)/.test(req.url)) {
    res.writeHead(403);
    res.end("Disabled in private staging");
    return;
  }
  const headers = Object.fromEntries(Object.entries(req.headers).filter(([key]) => !drop.has(key)));
  headers["x-forwarded-proto"] =
    host.endsWith(".trycloudflare.com") || host === "azkar-platform.seductivesulit.workers.dev"
      ? "https"
      : "http";
  headers["x-forwarded-host"] = host;
  const upstream = http.request(
    {
      hostname: "127.0.0.1",
      port: 3262,
      path: req.url,
      method: req.method,
      headers,
      timeout: 100000,
    },
    (r) => {
      const out = Object.fromEntries(Object.entries(r.headers).filter(([key]) => !drop.has(key)));
      out["cache-control"] = "private, no-store";
      out["x-robots-tag"] = "noindex, nofollow";
      if (typeof out.location === "string")
        out.location = out.location.replace(
          /^https?:\/\/(?:localhost|127\.0\.0\.1):3262(?=\/|$)/,
          headers["x-forwarded-proto"] + "://" + host,
        );
      res.writeHead(r.statusCode || 502, out);
      r.pipe(res);
    },
  );
  upstream.on("error", () => {
    if (!res.headersSent) res.writeHead(502);
    res.end("Staging origin unavailable");
  });
  upstream.on("timeout", () => upstream.destroy());
  req.on("aborted", () => upstream.destroy());
  req.pipe(upstream);
});
server.listen(3263, "127.0.0.1", () =>
  console.log("Protected staging gateway listening at 127.0.0.1:3263"),
);
