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
