import raw from "@/data/mhms-requirements.json";
import {
  blankJourney,
  validateJourney,
  relevantRows,
  extraRows,
  selectedScheme,
  type Journey,
  type CatalogueRow,
} from "./azkar-journey";

export const modes = ["practice", "application"] as const;
export type Mode = (typeof modes)[number];
export const statuses = ["pending", "gap", "verified", "not-applicable"] as const;
export type Status = (typeof statuses)[number];
export type Check = { status: Status; evidence: string; source: string; action: string };
export type Workspace = {
  scheme: string;
  premises: string;
  applicant: string;
  registration: string;
  scope: string;
  checks: Record<string, Check>;
  interview: string;
  inspection: string;
  sampling: string;
  training: string;
  corrective: string;
  revision: number;
  journey: Journey;
};
export const catalogue: CatalogueRow[] = [
  ...raw.map((r, i) => ({
    id: String(i + 1),
    key: r.key,
    document: r.document,
    clause: r.clause,
    title: r.title,
    kind: r.kind,
  })),
  ...extraRows,
];
export const activeCatalogue = (w: Workspace) => relevantRows(catalogue, w.scheme, w.journey);
export const blankCheck: Check = { status: "pending", evidence: "", source: "", action: "" };
export function blankWorkspace(): Workspace {
  return {
    scheme: "",
    premises: "",
    applicant: "",
    registration: "",
    scope: "",
    checks: {},
    interview: "",
    inspection: "",
    sampling: "",
    training: "",
    corrective: "",
    revision: 0,
    journey: blankJourney(),
  };
}
export function isMode(s: unknown): s is Mode {
  return s === "practice" || s === "application";
}
export function validateWorkspace(value: unknown): Workspace {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("Invalid workspace");
  const v = value as Record<string, unknown>;
  const result = blankWorkspace();
  for (const k of [
    "scheme",
    "premises",
    "applicant",
    "registration",
    "scope",
    "interview",
    "inspection",
    "sampling",
    "training",
    "corrective",
  ] as const) {
    if (typeof v[k] !== "string" || v[k].length > 12000) throw Error("Invalid " + k);
    result[k] = v[k].trim();
  }
  if (!Number.isSafeInteger(v.revision) || Number(v.revision) < 0) throw Error("Invalid revision");
  result.revision = Number(v.revision);
  result.journey = validateJourney(v.journey);
  if (!v.checks || typeof v.checks !== "object" || Array.isArray(v.checks))
    throw Error("Invalid checklist");
  for (const [id, c] of Object.entries(v.checks)) {
    if (!catalogue.some((r) => r.id === id) || !c || typeof c !== "object")
      throw Error("Invalid requirement");
    const check = c as Record<string, unknown>;
    if (!statuses.includes(check.status as Status)) throw Error("Invalid status");
    for (const key of ["evidence", "source", "action"])
      if (typeof check[key] !== "string" || (check[key] as string).length > 4000)
        throw Error("Invalid checklist field");
    result.checks[id] = {
      status: check.status as Status,
      evidence: String(check.evidence).trim(),
      source: String(check.source).trim(),
      action: String(check.action).trim(),
    };
  }
  return result;
}
export function evaluate(w: Workspace) {
  let verified = 0,
    excluded = 0,
    gaps = 0,
    pending = 0;
  const active = activeCatalogue(w);
  for (const row of active) {
    const c = w.checks[row.id] ?? blankCheck;
    if (c.status === "verified" && c.evidence && c.source) verified++;
    else if (c.status === "not-applicable" && c.source && c.action) excluded++;
    else if (c.status === "gap") gaps++;
    else pending++;
  }
  const applicable = active.length - excluded;
  const profileComplete = Boolean(
    selectedScheme(w.scheme) &&
      w.premises &&
      w.applicant &&
      w.registration &&
      w.scope &&
      w.journey.picName &&
      w.journey.picEmail &&
      w.journey.industrySize,
  );
  return {
    verified,
    excluded,
    gaps,
    pending,
    applicable,
    profileComplete,
    score: applicable ? Math.round((100 * verified) / applicable) : 0,
    reviewComplete: profileComplete && applicable > 0 && pending === 0 && gaps === 0,
  };
}
