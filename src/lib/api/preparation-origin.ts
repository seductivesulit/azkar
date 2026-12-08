export function isSameOrigin(req: Request) {
  const origin = req.headers.get("origin"),
    host = req.headers.get("host");
  if (!origin || !host) return false;
  try {
    const u = new URL(origin);
    return (
      u.host === host &&
      u.origin === origin &&
      (u.protocol === "http:" || u.protocol === "https:") &&
      req.headers.get("sec-fetch-site") !== "cross-site"
    );
  } catch {
    return false;
  }
}
