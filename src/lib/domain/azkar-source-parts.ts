// Page-preserving reader segments with exact line ranges for citation navigation.
export type SourcePart = { content: string; startLine: number; endLine: number };
export function sourceParts(body: string, max = 12000): SourcePart[] {
  const parts: SourcePart[] = [];
  let content = "",
    start = 1,
    line = 1;
  const flush = () => {
    if (content.trim()) {
      parts.push({ content, startLine: start, endLine: line - 1 });
    }
    content = "";
    start = line;
  };
  for (const row of body.split(/\r?\n/)) {
    if (/^===== PDF PAGE \d+ =====/.test(row) && content.trim()) flush();
    if (content.length + row.length + 1 > max && content.trim()) flush();
    if (row.length > max) {
      flush();
      for (let i = 0; i < row.length; i += max)
        parts.push({ content: row.slice(i, i + max), startLine: line, endLine: line });
      line++;
      start = line;
      continue;
    }
    content += row + "\n";
    line++;
  }
  flush();
  return parts;
}
export function sourcePartForLine(parts: SourcePart[], line: number) {
  const exact = parts.findIndex((p) => p.startLine <= line && p.endLine >= line);
  if (exact >= 0) return exact;
  const next = parts.findIndex((p) => p.startLine >= line);
  return next >= 0 ? next : Math.max(0, parts.length - 1);
}
export function citationLine(locator: string) {
  const m = locator.match(/\blines (\d+)[–-]/);
  return m ? Number(m[1]) : null;
}
