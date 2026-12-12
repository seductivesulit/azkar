// Request-scoped MCP stdio service. Legacy 2025-11-25 protocol.
// Snapshot supplied only by the trusted parent; no network, shell, filesystem or mutation tools.
import { createInterface } from "node:readline";
const snapshot = JSON.parse(process.env.AZKAR_MCP_SNAPSHOT || "[]");
if (!Array.isArray(snapshot) || snapshot.length > 6) process.exit(2);
const refs = new Map(snapshot.map((s) => [s.number, s]));
const tool = {
  name: "read_regulatory_evidence",
  description: "Read an authorized regulatory passage by reference number.",
  inputSchema: {
    type: "object",
    properties: { reference: { type: "integer", minimum: 1, maximum: 6 } },
    required: ["reference"],
    additionalProperties: false,
  },
};
let state = "new";
const write = (x) => process.stdout.write(JSON.stringify(x) + "\n");
const error = (id, code, message) => write({ jsonrpc: "2.0", id, error: { code, message } });
for await (const line of createInterface({ input: process.stdin, crlfDelay: Infinity })) {
  let q;
  try {
    if (line.length > 16000) throw Error();
    q = JSON.parse(line);
  } catch {
    error(null, -32700, "Parse error");
    continue;
  }
  if (q?.jsonrpc !== "2.0" || typeof q.method !== "string") {
    error(q?.id ?? null, -32600, "Invalid request");
    continue;
  }
  if (q.method === "notifications/initialized" && state === "negotiated") {
    state = "ready";
    continue;
  }
  if (q.id === undefined) continue;
  if (q.method === "initialize" && state === "new") {
    if (q.params?.protocolVersion !== "2025-11-25") {
      error(q.id, -32602, "Unsupported protocol");
      continue;
    }
    state = "negotiated";
    write({
      jsonrpc: "2.0",
      id: q.id,
      result: {
        protocolVersion: "2025-11-25",
        capabilities: { tools: {} },
        serverInfo: { name: "azkar-regulatory-evidence", version: "1.0.0" },
      },
    });
    continue;
  }
  if (state !== "ready") {
    error(q.id, -32002, "Not initialized");
    continue;
  }
  if (q.method === "ping") {
    write({ jsonrpc: "2.0", id: q.id, result: {} });
    continue;
  }
  if (q.method === "tools/list") {
    write({ jsonrpc: "2.0", id: q.id, result: { tools: [tool] } });
    continue;
  }
  if (q.method === "tools/call") {
    const a = q.params?.arguments,
      n = a?.reference;
    const entry =
      q.params?.name === tool.name && a && Object.keys(a).length === 1 && Number.isInteger(n)
        ? refs.get(n)
        : undefined;
    const payload = entry
      ? { ok: true, evidence: entry }
      : { ok: false, error: "REFERENCE_NOT_AUTHORIZED" };
    write({
      jsonrpc: "2.0",
      id: q.id,
      result: { content: [{ type: "text", text: JSON.stringify(payload) }], isError: !entry },
    });
    continue;
  }
  error(q.id, -32601, "Method not found");
}
