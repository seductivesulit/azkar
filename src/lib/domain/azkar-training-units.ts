import { createHash } from "node:crypto";
import { sourceParts } from "./azkar-source-parts";
export type TrainingSection = { title: string; page: number };
export type TrainingUnit = { id: string; title: string; content: string };
function unit(title: string, content: string): TrainingUnit {
  return {
    id: createHash("sha256")
      .update(title + "\n" + content)
      .digest("hex")
      .slice(0, 20),
    title,
    content,
  };
}
export function trainingReferenceUnits(
  body: string,
  sections: TrainingSection[] = [],
): TrainingUnit[] {
  const parts = sourceParts(body, 10000),
    units: TrainingUnit[] = [];
  let page = 0;
  const seen = new Map<number, number>();
  for (const part of parts) {
    const match = part.content.match(/^===== PDF PAGE (\d+) =====/m);
    if (match) page = Number(match[1]);
    const content = part.content.replace(/^===== PDF PAGE \d+ =====\s*/m, "").trim();
    if (content.length < 20) continue;
    const n = (seen.get(page) ?? 0) + 1;
    seen.set(page, n);
    const section = sections.filter((s) => s.page <= page).at(-1);
    const title = page
      ? (section ? section.title + " · PDF page " + page : "PDF page " + page) +
        (n > 1 ? " · Part " + n : "")
      : "Reading section " + (units.length + 1);
    units.push(unit(title, content));
  }
  return units;
}
