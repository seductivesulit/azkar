export type AiSection = {
  heading: string;
  paragraphs: string[];
  bullets: string[];
  references: number[];
};
export type AiAction = {
  action: string;
  owner: string;
  evidence: string;
  priority: "critical" | "high" | "normal";
  references: number[];
};
export type AiAnswer = {
  title: string;
  summary: string;
  sections: AiSection[];
  table: { heading: string; columns: string[]; rows: string[][] };
  actions: AiAction[];
  uncertainties: string[];
  followUp: string[];
};
const string = { type: "string" };
const strings = { type: "array", items: string };
const refs = { type: "array", items: { type: "integer" } };
function object(properties: Record<string, unknown>) {
  return {
    type: "object",
    properties,
    required: Object.keys(properties),
    additionalProperties: false,
  };
}
export const answerSchema = object({
  title: string,
  summary: string,
  sections: {
    type: "array",
    items: object({ heading: string, paragraphs: strings, bullets: strings, references: refs }),
  },
  table: object({ heading: string, columns: strings, rows: { type: "array", items: strings } }),
  actions: {
    type: "array",
    items: object({
      action: string,
      owner: string,
      evidence: string,
      priority: { type: "string", enum: ["critical", "high", "normal"] },
      references: refs,
    }),
  },
  uncertainties: strings,
  followUp: strings,
});
const record = (v: unknown) => {
  if (!v || typeof v !== "object" || Array.isArray(v)) throw Error("AI_INVALID_FORMAT");
  return v as Record<string, unknown>;
};
function str(v: unknown, max = 5000) {
  if (typeof v !== "string" || v.length > max) throw Error("AI_INVALID_FORMAT");
  return v.trim();
}
function arr<T>(v: unknown, fn: (x: unknown) => T, max = 30) {
  if (!Array.isArray(v) || v.length > max) throw Error("AI_INVALID_FORMAT");
  return v.map((x) => fn(x));
}
export function validateAnswer(v: unknown, count: number): AiAnswer {
  const x = record(v),
    reference = (v: unknown) =>
      arr(
        v,
        (n) => {
          if (!Number.isInteger(n) || Number(n) < 1 || Number(n) > count)
            throw Error("AI_INVALID_REFERENCE");
          return Number(n);
        },
        12,
      );
  const table = record(x.table),
    columns = arr(table.columns, (x) => str(x, 150), 8),
    rows = arr(table.rows, (r) => arr(r, (x) => str(x, 1500), 8), 30);
  if (rows.some((r) => r.length !== columns.length) || (!columns.length && rows.length))
    throw Error("AI_INVALID_FORMAT");
  const result: AiAnswer = {
    title: str(x.title, 240),
    summary: str(x.summary),
    sections: arr(
      x.sections,
      (s) => {
        const r = record(s);
        return {
          heading: str(r.heading, 240),
          paragraphs: arr(r.paragraphs, str),
          bullets: arr(r.bullets, str),
          references: reference(r.references),
        };
      },
      12,
    ),
    table: { heading: str(table.heading, 240), columns, rows },
    actions: arr(
      x.actions,
      (a) => {
        const r = record(a),
          priority = str(r.priority);
        if (!["critical", "high", "normal"].includes(priority)) throw Error("AI_INVALID_FORMAT");
        return {
          action: str(r.action),
          owner: str(r.owner, 300),
          evidence: str(r.evidence),
          priority: priority as AiAction["priority"],
          references: reference(r.references),
        };
      },
      15,
    ),
    uncertainties: arr(x.uncertainties, str, 12),
    followUp: arr(x.followUp, (s) => str(s, 500), 4),
  };
  if (!result.title || !result.summary) throw Error("AI_INVALID_FORMAT");
  for (const m of JSON.stringify(result).matchAll(/\[(\d+)\]/g)) {
    if (Number(m[1]) < 1 || Number(m[1]) > count) throw Error("AI_INVALID_REFERENCE");
  }
  if (
    count > 0 &&
    !result.sections.some((s) => s.references.length) &&
    !result.actions.some((a) => a.references.length)
  )
    throw Error("AI_MISSING_REFERENCES");
  return result;
}
export function answerMarkdown(a: AiAnswer) {
  const cite = (r: number[]) => (r.length ? " " + r.map((n) => "[" + n + "]").join(" ") : "");
  return [
    "# " + a.title,
    a.summary,
    ...a.sections.flatMap((s) => [
      "## " + s.heading,
      ...s.paragraphs,
      ...s.bullets.map((b) => "- " + b),
      cite(s.references),
    ]),
    ...(a.table.columns.length
      ? [
          "## " + a.table.heading,
          "| " + a.table.columns.join(" | ") + " |",
          "| " + a.table.columns.map(() => "---").join(" | ") + " |",
          ...a.table.rows.map(
            (r) =>
              "| " +
              r.map((c) => c.replaceAll("|", "\\|").replaceAll("\n", " ")).join(" | ") +
              " |",
          ),
        ]
      : []),
    ...(a.actions.length
      ? [
          "## Action plan",
          ...a.actions.map(
            (x) =>
              "- **" +
              x.priority.toUpperCase() +
              " — " +
              x.action +
              "** | Owner: " +
              x.owner +
              " | Evidence: " +
              x.evidence +
              cite(x.references),
          ),
        ]
      : []),
    ...(a.uncertainties.length
      ? ["## Points to verify", ...a.uncertainties.map((x) => "- " + x)]
      : []),
    ...(a.followUp.length ? ["## Follow-up", ...a.followUp.map((x) => "- " + x)] : []),
  ]
    .filter((s) => s.trim())
    .join("\n\n");
}

// Provider-neutral professional Markdown adapter; text is rendered as React nodes, never as HTML.
export function parseProfessionalMarkdown(raw: string, count: number): AiAnswer {
  if (typeof raw !== "string" || !raw.trim() || raw.length > 35000)
    throw Error("AI_INVALID_FORMAT");
  let text = raw
    .trim()
    .replace(/^\s*```(?:markdown|md)?\s*\n/i, "")
    .replace(/\n```\s*$/, "");
  let invalid = false;
  const clean = (s: string) =>
    s
      .replace(/\[(\d+)\]/g, (m, n) => {
        if (+n >= 1 && +n <= count) return m;
        invalid = true;
        return "[unverified reference]";
      })
      .trim();
  text = clean(text);
  const refs = (v: string) => [
    ...new Set(
      [...v.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1])).filter((n) => n >= 1 && n <= count),
    ),
  ];
  const result: AiAnswer = {
    title: "AZKAR guidance",
    summary: "",
    sections: [],
    table: { heading: "Evidence overview", columns: [], rows: [] },
    actions: [],
    uncertainties: [],
    followUp: [],
  };
  let current: AiSection | null = null;
  const section = (heading: string) => {
    current = {
      heading: heading || "Further details",
      paragraphs: [],
      bullets: [],
      references: [],
    };
    result.sections.push(current);
    return current;
  };
  const add = (line: string) => {
    const s = current ?? section("Guidance");
    const r = refs(line);
    s.references = [...new Set([...s.references, ...r])];
    const bullet = line.match(/^\s*(?:[-*•]|\d+[.)])\s+(.+)/);
    if (bullet) s.bullets.push(bullet[1]);
    else s.paragraphs.push(line);
  };
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || /^[-*_]{3,}$/.test(line)) continue;
    const heading = line.match(/^#{1,6}\s+(.+?)\s*#*$/);
    if (heading) {
      if (result.title === "AZKAR guidance" && !result.summary && !result.sections.length) {
        result.title = heading[1];
      } else section(heading[1]);
      continue;
    }
    if (line.startsWith("|") && i + 1 < lines.length && /^\s*\|[\s|:-]+\|\s*$/.test(lines[i + 1])) {
      const cells = (l: string) =>
        l
          .trim()
          .replace(/^\||\|$/g, "")
          .split("|")
          .map((v) => v.trim());
      const cols = cells(line),
        rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const row = cells(lines[i]);
        if (row.length === cols.length) rows.push(row);
        else add(lines[i].trim());
        i++;
      }
      i--;
      if (
        cols.length >= 2 &&
        cols.length <= 8 &&
        rows.length &&
        result.table.columns.length === 0
      ) {
        result.table = {
          heading: (current as AiSection | null)?.heading ?? "Evidence overview",
          columns: cols,
          rows: rows.slice(0, 30),
        };
      } else {
        add(cols.join(" — "));
        for (const row of rows) add(row.join(" — "));
      }
      continue;
    }
    if (!result.summary && !current && !/^[-*•]\s/.test(line)) {
      result.summary = line;
      continue;
    }
    add(line);
  }
  if (!result.summary) {
    const first = result.sections[0];
    result.summary = first?.paragraphs.shift() ?? first?.bullets.shift() ?? result.title;
  }
  const follow = result.sections.filter((s) =>
    /^(?:follow.?up|next questions|soalan susulan)/i.test(s.heading),
  );
  result.followUp = follow
    .flatMap((s) => [...s.bullets, ...s.paragraphs])
    .filter((q) => q.endsWith("?"))
    .slice(0, 4);
  result.sections = result.sections.filter(
    (s) =>
      !follow.includes(s) ||
      s.paragraphs.some((p) => !p.endsWith("?")) ||
      s.bullets.some((p) => !p.endsWith("?")),
  );
  const hasCitation = refs(text).length > 0;
  if (invalid)
    result.uncertainties.push(
      "The response contained a reference outside the retrieved source list. Verify the affected claim.",
    );
  if (count > 0 && !hasCitation)
    result.uncertainties.push(
      "No explicit source citation was produced. Treat the response as guidance and check the retrieved references before relying on regulatory claims.",
    );
  result.sections = result.sections.filter(
    (s) => s.paragraphs.length || s.bullets.length || s.references.length,
  );
  return result;
}
