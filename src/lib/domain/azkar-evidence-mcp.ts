import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import path from "node:path";
export type Evidence = {
  number: number;
  title: string;
  locator: string;
  kind: string;
  reviewStatus: string;
  text: string;
  sha256: string;
  source: string;
};
export async function withEvidenceMcp<T>(
  snapshot: Evidence[],
  fn: (
    tool: { name: string; description: string; inputSchema: Record<string, unknown> },
    read: (n: number) => Promise<string>,
  ) => Promise<T>,
): Promise<T> {
  if (
    !snapshot.length ||
    snapshot.length > 6 ||
    Buffer.byteLength(JSON.stringify(snapshot)) > 24000
  )
    throw Error("MCP_SNAPSHOT_LIMIT");
  const child = spawn(
    process.execPath,
    [path.join(process.cwd(), "scripts", "azkar-regulatory-mcp.mjs")],
    {
      env: {
        NODE_ENV: "production",
        SystemRoot: process.env.SystemRoot,
        AZKAR_MCP_SNAPSHOT: JSON.stringify(snapshot),
      },
      stdio: ["pipe", "pipe", "pipe"],
      windowsHide: true,
    },
  );
  const lines = createInterface({ input: child.stdout });
  let seq = 0;
  const pending = new Map<
    number,
    {
      resolve: (v: unknown) => void;
      reject: (e: Error) => void;
      timer: ReturnType<typeof setTimeout>;
    }
  >();
  const fail = () => {
    for (const p of pending.values()) {
      clearTimeout(p.timer);
      p.reject(Error("MCP_TRANSPORT"));
    }
    pending.clear();
  };
  child.on("error", fail);
  child.on("exit", fail);
  child.stdin.on("error", fail);
  child.stderr.resume();
  lines.on("line", (line) => {
    try {
      if (line.length > 30000) throw Error();
      const x = JSON.parse(line);
      const p = pending.get(x.id);
      if (!p || x.jsonrpc !== "2.0") throw Error();
      pending.delete(x.id);
      clearTimeout(p.timer);
      if (x.error) p.reject(Error("MCP_RPC_ERROR"));
      else p.resolve(x.result);
    } catch {
      fail();
      child.kill();
    }
  });
  const rpc = (method: string, params: unknown = {}): Promise<unknown> =>
    new Promise((resolve, reject) => {
      const id = ++seq;
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(Error("MCP_TIMEOUT"));
        child.kill();
      }, 3000);
      pending.set(id, { resolve, reject, timer });
      child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
    });
  try {
    const init = (await rpc("initialize", {
      protocolVersion: "2025-11-25",
      capabilities: {},
      clientInfo: { name: "azkar", version: "1.0.0" },
    })) as { protocolVersion?: string };
    if (init.protocolVersion !== "2025-11-25") throw Error("MCP_VERSION");
    child.stdin.write(
      JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) + "\n",
    );
    const list = (await rpc("tools/list")) as {
      tools: { name: string; description: string; inputSchema: Record<string, unknown> }[];
    };
    if (list.tools?.length !== 1 || list.tools[0].name !== "read_regulatory_evidence")
      throw Error("MCP_TOOL_REGISTRY");
    return await fn(list.tools[0], async (n) => {
      const r = (await rpc("tools/call", {
        name: list.tools[0].name,
        arguments: { reference: n },
      })) as { content?: { type: string; text: string }[] };
      const v = r.content?.[0];
      if (v?.type !== "text" || typeof v.text !== "string" || v.text.length > 6000)
        throw Error("MCP_RESULT");
      return v.text;
    });
  } finally {
    fail();
    lines.close();
    child.stdin.end();
    child.kill();
  }
}
