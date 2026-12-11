// @vitest-environment node
import { describe, it, expect, vi } from "vitest";
import { parseQuestion, reply } from "../scripts/telegram-bot";
const dm = (text: string) => ({ chat: { id: 123, type: "private" }, from: { id: 123 }, text });
describe("Telegram public service boundaries", () => {
  it("handles specialist questions and ordinary text", () => {
    expect(parseQuestion("/ask has What is HAS?")).toEqual({
      persona: "has",
      question: "What is HAS?",
    });
    expect(parseQuestion("/ask@adzkar_bot logistics Warehouse segregation?").persona).toBe(
      "logistics",
    );
    expect(parseQuestion("What is halal?").persona).toBe("knowledge");
  });
  it("rejects groups, bots, mismatched identities and attachments", async () => {
    const handler = vi.fn(async () => "answer");
    expect(
      await reply({ ...dm("Question"), chat: { id: 123, type: "group" } }, handler),
    ).toBeNull();
    expect(await reply({ ...dm("Question"), from: { id: 124 } }, handler)).toBeNull();
    expect(await reply({ ...dm("Question"), from: { id: 123, is_bot: true } }, handler)).toBeNull();
    expect(await reply({ ...dm("Question"), text: undefined }, handler)).toMatch(/text question/);
    expect(handler).not.toHaveBeenCalled();
  });
  it("does not forward secrets or personal contact information", async () => {
    const handler = vi.fn(async () => "answer");
    expect(await reply(dm("/ask Contact person@example.test"), handler)).toMatch(/remove personal/);
    expect(handler).not.toHaveBeenCalled();
  });
  it("handles help without invoking inference", async () => {
    const handler = vi.fn(async () => "answer");
    expect(await reply(dm("/start"), handler)).toMatch(/AZKAR/);
    expect(await reply(dm("/specialists"), handler)).toMatch(/logistics/);
    expect(await reply(dm("/privacy"), handler)).toMatch(/Telegram/);
    expect(await reply(dm("/unknown"), handler)).toMatch(/Unknown command/);
    expect(handler).not.toHaveBeenCalled();
  });
  it("routes eligible public questions to the intended specialist", async () => {
    const handler = vi.fn(async () => "verified public answer");
    expect(await reply(dm("/ask auditor How do I prepare an internal audit?"), handler)).toBe(
      "verified public answer",
    );
    expect(handler).toHaveBeenCalledWith({
      persona: "auditor",
      question: "How do I prepare an internal audit?",
    });
  });
});

// Additional platform-wide channel contract tests.
import { courseOverview, serviceAreas, webLink } from "../scripts/telegram-bot";
import { specialistIds } from "../src/lib/domain/azkar-specialist-prompts";
import { curricula } from "../src/lib/domain/azkar-curriculum";
describe("AZKAR platform Telegram service catalogue", () => {
  it("lists every specialist from the authoritative registry", async () => {
    const menu = await reply(
      dm("/specialists"),
      vi.fn(async () => "answer"),
    );
    for (const id of specialistIds) expect(menu).toContain(id + " —");
  });
  it("lists all current authenticated service areas", async () => {
    const menu = await reply(
      dm("/services"),
      vi.fn(async () => "answer"),
    );
    for (const [, label] of serviceAreas) expect(menu).toContain(label);
    expect(serviceAreas).toHaveLength(17);
  });
  it("exposes curriculum metadata without revealing assessment keys", async () => {
    const handler = vi.fn(async () => "answer");
    const menu = await reply(dm("/academy"), handler);
    for (const c of curricula) {
      expect(menu).toContain(c.id);
      const overview = courseOverview(c.id);
      expect(overview).toContain(c.title);
      for (const q of c.questions) expect(overview).not.toContain(q.prompt);
    }
    expect(handler).not.toHaveBeenCalled();
  });
  it("requires explicit AI command for hosted consent and supports language selection", () => {
    expect(parseQuestion("/ai ms has Apakah HAS?")).toEqual({
      persona: "has",
      question: "Apakah HAS?",
      hosted: true,
      language: "ms",
    });
    expect(parseQuestion("/ask has What is HAS?")).not.toHaveProperty("hosted");
    expect(parseQuestion("/logistics What controls apply?")).toEqual({
      persona: "logistics",
      question: "What controls apply?",
    });
  });
  it("handles bare specialist commands and never accepts arbitrary web routes", async () => {
    const handler = vi.fn(async () => "answer");
    expect(await reply(dm("/auditor"), handler)).toMatch(/Mock Auditor/);
    expect(await reply(dm("/open https://bad.example"), handler)).toMatch(/valid routes/);
    expect(webLink("../api/auth")).toBeNull();
    expect(handler).not.toHaveBeenCalled();
  });
  it("validates configured HTTPS handoff origin", () => {
    const old = process.env.AZKAR_TELEGRAM_WEB_URL;
    try {
      process.env.AZKAR_TELEGRAM_WEB_URL = "https://azkar.example";
      expect(webLink("academy")).toBe("https://azkar.example/academy");
      process.env.AZKAR_TELEGRAM_WEB_URL = "http://azkar.example";
      expect(webLink("academy")).toBeNull();
      process.env.AZKAR_TELEGRAM_WEB_URL = "https://user:pass@azkar.example";
      expect(webLink("academy")).toBeNull();
    } finally {
      if (old === undefined) delete process.env.AZKAR_TELEGRAM_WEB_URL;
      else process.env.AZKAR_TELEGRAM_WEB_URL = old;
    }
  });
});
