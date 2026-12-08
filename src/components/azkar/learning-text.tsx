import { Fragment } from "react";
function inline(s: string) {
  return s.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((t, i) =>
    t.startsWith("**") && t.endsWith("**") ? (
      <strong key={i}>{t.slice(2, -2)}</strong>
    ) : t.startsWith("`") && t.endsWith("`") ? (
      <code key={i} className="rounded bg-tq-fill px-1">
        {t.slice(1, -1)}
      </code>
    ) : (
      <Fragment key={i}>{t}</Fragment>
    ),
  );
}
export function LearningText({ content }: { content: string }) {
  const lines = content.split(/\r?\n/),
    out: React.ReactNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const l = lines[i].trim();
    if (!l) {
      i++;
      continue;
    }
    const k = i;
    const h = l.match(/^(#{1,6})\s+(.+)$/);
    if (h) {
      out.push(
        <h3
          key={k}
          className={
            (h[1].length < 3 ? "text-xl" : "text-base") + " mt-5 font-semibold tracking-tight"
          }
        >
          {inline(h[2])}
        </h3>,
      );
      i++;
      continue;
    }
    if (/^[-*]\s+/.test(l)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim()))
        items.push(lines[i++].trim().replace(/^[-*]\s+/, ""));
      out.push(
        <ul key={k} className="ml-5 list-disc space-y-1">
          {items.map((x, j) => (
            <li key={j}>{inline(x)}</li>
          ))}
        </ul>,
      );
      continue;
    }
    if (/^\|.*\|$/.test(l)) {
      const rows: string[][] = [];
      while (i < lines.length && /^\|.*\|$/.test(lines[i].trim())) {
        const r = lines[i++]
          .trim()
          .slice(1, -1)
          .split("|")
          .map((x) => x.trim());
        if (!r.every((x) => /^:?-+:?$/.test(x))) rows.push(r);
      }
      out.push(
        <div key={k} className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <tbody>
              {rows.map((r, j) => (
                <tr key={j}>
                  {r.map((v, m) =>
                    j === 0 ? (
                      <th key={m} className="border border-tq-ln bg-tq-fill p-2 text-left">
                        {inline(v)}
                      </th>
                    ) : (
                      <td key={m} className="border border-tq-ln p-2">
                        {inline(v)}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }
    if (/^---+$/.test(l)) {
      out.push(<hr key={k} className="border-tq-ln" />);
      i++;
      continue;
    }
    out.push(<p key={k}>{inline(l)}</p>);
    i++;
  }
  return <div className="space-y-3 text-sm leading-7 text-tq-ink">{out}</div>;
}
