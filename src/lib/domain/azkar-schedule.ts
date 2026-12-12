export const cadences = ["none", "weekly", "monthly", "quarterly", "annual"] as const;
export type Cadence = (typeof cadences)[number];
export function isCadence(v: unknown): v is Cadence {
  return cadences.includes(v as Cadence);
}
export function validDate(value: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value
  );
}
export function nextOccurrence(
  dueDate: string,
  cadence: Exclude<Cadence, "none">,
  anchorDay = Number(dueDate.slice(-2)),
) {
  if (!validDate(dueDate) || !Number.isInteger(anchorDay) || anchorDay < 1 || anchorDay > 31)
    throw Error("Invalid recurrence date");
  const d = new Date(dueDate + "T00:00:00Z");
  if (cadence === "weekly") {
    d.setUTCDate(d.getUTCDate() + 7);
    return d.toISOString().slice(0, 10);
  }
  const interval = { monthly: 1, quarterly: 3, annual: 12 }[cadence];
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + interval);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(anchorDay, last));
  return d.toISOString().slice(0, 10);
}
export function calendarText(value: string) {
  return value
    .replaceAll("\\", "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replaceAll(";", "\\;")
    .replaceAll(",", "\\,");
}
export type CalendarItem = { id: string; title: string; due: string; description: string };
export function calendarExport(items: CalendarItem[], stamp: string) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//AZKAR//Compliance Calendar//EN",
    "CALSCALE:GREGORIAN",
  ];
  for (const item of items) {
    if (!validDate(item.due)) continue;
    lines.push(
      "BEGIN:VEVENT",
      "UID:" + calendarText(item.id) + "@azkar.local",
      "DTSTAMP:" + stamp,
      "DTSTART;VALUE=DATE:" + item.due.replaceAll("-", ""),
      "SUMMARY:" + calendarText(item.title),
      "DESCRIPTION:" + calendarText(item.description),
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR", "");
  return lines.join("\r\n");
}
