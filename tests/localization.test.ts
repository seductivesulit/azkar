import { describe, expect, it } from "vitest";
import { DEFAULT_LOCALE, LOCALES, resolveLocale, translate, interpolate } from "@/lib/i18n";
import dictionary from "@/lib/i18n/dictionaries.json";
import mhms from "@/data/mhms-requirements.json";
describe("AZKAR localization", () => {
  it("defaults to English and exposes only intentional interface locales", () => {
    expect(DEFAULT_LOCALE).toBe("en");
    expect(LOCALES).toEqual(["en", "ms"]);
    expect(resolveLocale("fr")).toBe("en");
  });
  it("uses English keys and retains Malay translations", () => {
    for (const [key, row] of Object.entries(dictionary)) expect(row.en).toBe(key);
    expect(translate("Overdue NCR: EXAMPLE", "ms")).toBe("NCR lewat: EXAMPLE");
    expect(interpolate("Hello {name}", { name: "AZKAR" })).toBe("Hello AZKAR");
  });
  it("retains all regulatory rows with stable keys and normalized titles", () => {
    expect(mhms).toHaveLength(167);
    for (const row of mhms) {
      expect(row.title.trim().length).toBeGreaterThan(0);
      expect(row).not.toHaveProperty("titre");
    }
  });
});
