// @vitest-environment node
import { describe, it, expect } from "vitest";
import {
  desks,
  workspaceScreen,
  privateCallback,
  callbackCommand,
} from "../src/lib/domain/telegram-workspace";
import { specialistIds } from "../src/lib/domain/azkar-specialist-prompts";
import { curricula } from "../src/lib/domain/azkar-curriculum";
describe("AZKAR interactive workspace", () => {
  it("covers every specialist exactly once", () => {
    expect(desks.flatMap((d) => [...d.personas]).sort()).toEqual([...specialistIds].sort());
  });
  it("exposes only valid bounded callbacks for each service desk", () => {
    const screens = [
      workspaceScreen("az:home"),
      workspaceScreen("az:account"),
      workspaceScreen("az:courses"),
      workspaceScreen("az:practice"),
      workspaceScreen("az:p:1"),
      ...desks.map((d) => workspaceScreen("az:d:" + d.id)),
    ];
    for (const screen of screens) {
      expect(screen).not.toBeNull();
      for (const row of screen!.rows)
        for (const btn of row)
          if ("callback_data" in btn) {
            expect(Buffer.byteLength(btn.callback_data)).toBeLessThanOrEqual(64);
            expect(privateCallback(btn.callback_data, 1, 1, "private")).toBe(true);
          }
    }
  });
  it("rejects forged callback data and non-private identities", () => {
    expect(privateCallback("az:home", 1, 2, "private")).toBe(false);
    expect(privateCallback("az:home", 1, 1, "group")).toBe(false);
    expect(privateCallback("az:s:admin", 1, 1, "private")).toBe(false);
    expect(privateCallback("az:c:../exam", 1, 1, "private")).toBe(false);
    expect(privateCallback("az:unlink", 1, 1, "private")).toBe(false);
  });
  it("selects real course pathways and specialist commands", () => {
    for (const c of curricula) expect(callbackCommand("az:c:" + c.id)).toBe("/course " + c.id);
    for (const p of specialistIds) expect(callbackCommand("az:s:" + p)).toBe("/" + p);
  });
  it("does not advertise a Mini App without a validated HTTPS origin", () => {
    expect(JSON.stringify(workspaceScreen("az:home", "http://localhost"))).not.toContain("web_app");
    expect(JSON.stringify(workspaceScreen("az:home", "https://example.test"))).toContain(
      "https://example.test/telegram-workspace",
    );
    expect(
      JSON.stringify(workspaceScreen("az:home", "https://user:pass@example.test")),
    ).not.toContain("web_app");
  });
  it("provides distinct practice feedback without recording a credential", () => {
    expect(workspaceScreen("az:p:1")?.text).toMatch(/^Correct/);
    expect(workspaceScreen("az:p:0")?.text).toMatch(/^Review required/);
    expect(workspaceScreen("az:p:1")?.text).toMatch(/not recorded as formal competency/);
  });
});
