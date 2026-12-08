import assert from "node:assert/strict";
import { withEvidenceMcp, type Evidence } from "../src/lib/domain/azkar-evidence-mcp";
import { generateAgentAnswer, externalEvidenceAllowed } from "../src/lib/domain/azkar-agent";
import { specialistIds, specialistInstructions } from "../src/lib/domain/azkar-specialist-prompts";
import {
  processingConfirmed,
  resolveAiProcessingMode,
} from "../src/lib/domain/azkar-ai-processing";
import { retrieveDetailed } from "../src/lib/data/azkar-knowledge";
const e: Evidence = {
  number: 1,
  source: "synthetic",
  sha256: "a".repeat(64),
  title: "Synthetic training fixture",
  locator: "Fixture line 1",
  kind: "training",
  reviewStatus: "test",
  text: "For this synthetic exercise, the blue receiving tag is BLUE-742.",
};
const schema = {
  title: "Synthetic evidence",
  summary: "The receiving tag is BLUE-742.",
  sections: [{ heading: "Fixture", paragraphs: ["BLUE-742 [1]"], bullets: [], references: [1] }],
  table: { heading: "", columns: [], rows: [] },
  actions: [],
  uncertainties: [],
  followUp: [],
};
const call = (ref: number, id = "call-1") => ({
  finish_reason: "tool_calls",
  message: {
    content: null,
    tool_calls: [
      {
        id,
        type: "function",
        function: {
          name: "read_regulatory_evidence",
          arguments: JSON.stringify({ reference: ref }),
        },
      },
    ],
  },
});
const stop = { finish_reason: "stop", message: { content: "ready" } };
const final = { finish_reason: "stop", message: { content: JSON.stringify(schema) } };
const env = { NODE_ENV: "test" as const, NVIDIA_API_KEY: "fixture-key" };
async function main() {
  assert.equal(specialistIds.length, 14);
  assert(specialistIds.every((id) => specialistInstructions[id].length > 50));
  assert(!processingConfirmed("nvidia", { confirmProcessing: true }));
  assert(processingConfirmed("nvidia", { confirmExternal: true }));
  assert.equal(
    resolveAiProcessingMode({ AZKAR_AI_PROVIDER: "nvidia", NVIDIA_API_KEY: "test" }),
    "retrieval",
  );
  assert.equal(
    resolveAiProcessingMode({
      AZKAR_AI_PROVIDER: "nvidia",
      AZKAR_ENABLE_NVIDIA: "1",
      NVIDIA_API_KEY: "test",
    }),
    "nvidia",
  );
  assert(!externalEvidenceAllowed({}, e.source, e.sha256));
  assert(
    externalEvidenceAllowed(
      { AZKAR_EXTERNAL_SOURCE_ALLOWLIST: e.source + "@" + e.sha256 },
      e.source,
      e.sha256,
    ),
  );
  assert(
    !externalEvidenceAllowed(
      { AZKAR_EXTERNAL_SOURCE_ALLOWLIST: e.source + "@" + e.sha256 },
      e.source,
      "b".repeat(64),
    ),
  );
  console.log(
    "PASS 14 specialist prompts, provider opt-in, hosted consent, exact source hash allowlist",
  );
  await withEvidenceMcp([e], async (tool, read) => {
    assert.equal(tool.name, "read_regulatory_evidence");
    assert.equal(JSON.parse(await read(1)).evidence.text, e.text);
    assert.equal(JSON.parse(await read(2)).ok, false);
  });
  await withEvidenceMcp([{ ...e, text: "Other tenant snapshot" }], async (_, read) => {
    assert.equal(JSON.parse(await read(1)).evidence.text, "Other tenant snapshot");
    assert.equal(JSON.parse(await read(2)).ok, false);
  });
  console.log(
    "PASS actual MCP stdio initialize, list, call, unauthorized reference and independent request snapshots",
  );
  const original = globalThis.fetch;
  async function mock(choices: unknown[], expected?: string) {
    let i = 0;
    globalThis.fetch = async (_u, options) => {
      const b = JSON.parse(String(options?.body));
      const c = choices[i++];
      assert(c, "unexpected request");
      if (i === 2 && expected) {
        assert(
          b.messages.some(
            (x: { role: string; content: string }) =>
              x.role === "tool" && x.content.includes(expected),
          ),
        );
      }
      return Response.json({ choices: [c] });
    };
    try {
      return await generateAgentAnswer(
        "nvidia",
        "Use only fixture evidence",
        "What is the receiving tag?",
        [e],
        env,
      );
    } finally {
      globalThis.fetch = original;
    }
  }
  assert.equal((await mock([call(1), stop, final], "BLUE-742")).structured.summary, schema.summary);
  assert.equal(
    (await mock([call(2), call(1, "call-2"), stop, final], "REFERENCE_NOT_AUTHORIZED")).model,
    "nvidia/nemotron-3.5-lightning-30b-a3b",
  );
  await assert.rejects(mock([call(1), call(1), stop, final]), /AI_TOOL_PROTOCOL/);
  await assert.rejects(mock([stop]), /AI_NO_TOOL_EVIDENCE/);
  const truncated = { finish_reason: "length", message: { content: "{}" } };
  await assert.rejects(mock([call(1), stop, truncated, truncated]), /AI_INCOMPLETE_RESPONSE/);
  assert.equal((await mock([call(1), stop, truncated, final])).structured.summary, schema.summary);
  const invalid = {
    finish_reason: "stop",
    message: {
      content: JSON.stringify({
        ...schema,
        sections: [{ ...schema.sections[0], references: [2] }],
      }),
    },
  };
  await assert.rejects(mock([call(1), stop, invalid, invalid]), /AI_INVALID_REFERENCE/);
  console.log(
    "PASS agent state loop, recoverable tool error, duplicate ID rejection, no-evidence rejection, truncation rejection, invalid citation rejection",
  );
  if (process.env.AZKAR_KNOWLEDGE_DIR) {
    const r = await retrieveDetailed(
      "halal warehouse traceability segregation internal halal audit",
      6,
      {},
      (p) => p.kind === "official-copy",
      false,
    );
    assert(r.passages.length > 0);
    const snapshot = r.passages.map((p, i) => ({
      number: i + 1,
      source: p.source,
      sha256: p.sha256,
      title: p.title,
      locator: p.locator,
      kind: p.kind,
      reviewStatus: p.reviewStatus,
      text: p.text.slice(0, 700),
    }));
    await withEvidenceMcp(snapshot, async (_, read) => {
      const x = JSON.parse(await read(1));
      assert(x.ok && x.evidence.sha256 === snapshot[0].sha256);
    });
    console.log(
      "PASS real local regulatory retrieval and MCP read, source count=" +
        snapshot.length +
        "; no external transmission",
    );
  }
  if (process.argv.includes("--live")) {
    const r = await generateAgentAnswer(
      "nvidia",
      "You are AZKAR. Use only the synthetic fixture and cite [1].",
      "What is the receiving tag?",
      [e],
    );
    assert(
      r.structured.summary.includes("BLUE-742") ||
        JSON.stringify(r.structured.sections).includes("BLUE-742"),
    );
    console.log(
      "PASS live NVIDIA through actual MCP service and answer validation, model=" + r.model,
    );
  }
}
main().catch((e) => {
  console.error(e instanceof Error ? e.message : "TEST_FAILED");
  process.exitCode = 1;
});
