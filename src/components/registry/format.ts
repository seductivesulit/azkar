export type StatusTone = "success" | "warning" | "danger" | "info" | "neutral";

const SUCCESS_VALUES = [
  "ACTIVE",
  "APPROVED",
  "COMPLETED",
  "CLOSED",
  "PUBLISHED",
  "RELEASED",
  "RESOLVED",
  "VERIFIED",
];
const INFO_VALUES = [
  "PENDING",
  "UNDER_REVIEW",
  "DRAFT",
  "PLANNED",
  "SCHEDULED",
  "IN_PROGRESS",
  "PENDING_REVIEW",
  "SUBMITTED",
];
const DANGER_VALUES = [
  "REJECTED",
  "REVOKED",
  "OVERDUE",
  "CRITICAL",
  "ARCHIVED",
  "CANCELLED",
  "CANCELED",
  "NON_COMPLIANT",
];
const WARNING_VALUES = [
  "SUSPENDED",
  "WARNING",
  "EXPIRED",
  "QUARANTINE",
  "PAST_DUE",
  "TRIAL_EXPIRED",
];

export function statusTone(value: unknown): StatusTone {
  const text = String(value ?? "").toUpperCase();
  if (SUCCESS_VALUES.includes(text)) return "success";
  if (INFO_VALUES.includes(text)) return "info";
  if (DANGER_VALUES.includes(text)) return "danger";
  if (WARNING_VALUES.includes(text)) return "warning";
  return "neutral";
}

function formatJsonText(value: string): string {
  try {
    const parsed = JSON.parse(value) as unknown;
    if (Array.isArray(parsed)) return parsed.map((entry) => String(entry)).join(", ");
    if (parsed && typeof parsed === "object") {
      return Object.entries(parsed as Record<string, unknown>)
        .map(([key, entry]) => `${key}: ${String(entry)}`)
        .join(", ");
    }
  } catch {
    return value;
  }
  return value;
}

export function formatValue(type: string | undefined, value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (type === "date") {
    const parsed = new Date(String(value));
    return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toISOString().slice(0, 10);
  }
  if (type === "boolean") return value === true ? "Yes" : "No";
  if (type === "number") return String(value);
  if (typeof value === "string" && (value.startsWith("[") || value.startsWith("{"))) {
    return formatJsonText(value);
  }
  return String(value);
}
