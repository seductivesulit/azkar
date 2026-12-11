const HOST = "azkar-platform.seductivesulit.workers.dev";
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname !== HOST) return new Response("Not found", { status: 404 });
    if (!["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"].includes(request.method))
      return new Response("Method not allowed", { status: 405 });
    if (!request.headers.get("Authorization")?.startsWith("Basic "))
      return new Response("Private AZKAR staging", {
        status: 401,
        headers: {
          "WWW-Authenticate": 'Basic realm="AZKAR private staging", charset="UTF-8"',
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex, nofollow",
        },
      });
    const target = new URL(request.url);
    target.protocol = "http:";
    const headers = new Headers(request.headers);
    for (const name of [
      "host",
      "connection",
      "upgrade",
      "proxy-authorization",
      "forwarded",
      "x-forwarded-for",
      "x-forwarded-host",
      "x-forwarded-proto",
    ])
      headers.delete(name);
    try {
      const response = await env.AZKAR_ORIGIN.fetch(
        new Request(target.toString(), {
          method: request.method,
          headers,
          body: ["GET", "HEAD"].includes(request.method) ? undefined : request.body,
          redirect: "manual",
        }),
      );
      const out = new Headers(response.headers);
      out.set("Cache-Control", "private, no-store");
      out.set("X-Robots-Tag", "noindex, nofollow");
      out.set("Strict-Transport-Security", "max-age=31536000");
      out.set("X-Content-Type-Options", "nosniff");
      const loc = out.get("location");
      if (loc?.startsWith("http://" + HOST + "/"))
        out.set("location", "https://" + HOST + loc.slice(("http://" + HOST).length));
      return new Response(response.body, { status: response.status, headers: out });
    } catch {
      return new Response("AZKAR origin unavailable", {
        status: 503,
        headers: { "Cache-Control": "no-store", "Retry-After": "30" },
      });
    }
  },
};
