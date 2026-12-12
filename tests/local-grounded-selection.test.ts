// @vitest-environment node
import { describe, it, expect, vi } from "vitest";
import {
  evidenceCandidates,
  resolveCandidateSelection,
  selectGroundedExtracts,
} from "../src/lib/ai/orchestration/local-grounded";
const evidence = [
  {
    number: 4,
    text: "Preserve the identified lot and verify its approved receiving record before disposition.",
  },
  { number: 9, text: "Maintain traceability of relevant ingredients and suppliers." },
];
describe("Local grounded candidate selection", () => {
  it("returns exact original excerpts in selected order", () => {
    expect(resolveCandidateSelection({ ids: [2, 1] }, evidence)).toEqual([
      { reference: 9, quote: evidence[1].text },
      { reference: 4, quote: evidence[0].text },
    ]);
  });
  it("rejects invented, repeated or malformed candidate IDs and model-authored quotes", () => {
    for (const v of [
      { ids: [3] },
      { ids: [1, 1] },
      { ids: [] },
      { ids: ["1"] },
      { ids: [1], quote: "invented" },
      { extracts: [{ reference: 4, quote: "invented" }] },
    ])
      expect(() => resolveCandidateSelection(v, evidence)).toThrow();
  });
  it("bounds evidence and retains exact source text", () => {
    const long = "A".repeat(1000);
    expect(evidenceCandidates([{ number: 1, text: long }])[0].quote).toBe(long.slice(0, 600));
  });
  it("uses local-only model transport and rejects fabricated claims", async () => {
    const request = vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
      if (String(url).endsWith("/api/tags"))
        return Response.json({ models: [{ name: "llama3.2:3b" }] });
      const body = JSON.parse(String(init?.body));
      expect(String(url)).toBe("http://127.0.0.1:11434/api/chat");
      expect(init?.redirect).toBe("error");
      expect(body.options.num_predict).toBe(96);
      expect(body.format.properties.ids.items.enum).toEqual([1, 2]);
      return Response.json({
        done: true,
        done_reason: "stop",
        message: { content: JSON.stringify({ ids: [2] }) },
        prompt_eval_count: 50,
        eval_count: 8,
      });
    });
    const result = await selectGroundedExtracts(
      "Select evidence",
      "Traceability?",
      evidence,
      request as typeof fetch,
    );
    expect(result.extracts).toEqual([{ reference: 9, quote: evidence[1].text }]);
    expect(result.model).toBe("llama3.2:3b");
    expect(request).toHaveBeenCalledTimes(2);
  });
});
