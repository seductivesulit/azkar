import { specialistIds, specialistLabels, type Specialist } from "./azkar-specialist-prompts";
import { curricula } from "./azkar-curriculum";

export const desks = [
  {
    id: "intelligence",
    title: "AI Intelligence",
    description: "Evidence-led specialist consultation",
    personas: ["knowledge", "clause", "amendment", "multilingual"],
  },
  {
    id: "preparation",
    title: "Certification readiness",
    description: "Eligibility, preparation and evidence",
    personas: ["application", "compliance", "surveillance"],
  },
  {
    id: "simulator",
    title: "Audit centre",
    description: "Audit criteria, NCR and corrective action",
    personas: ["auditor", "capa", "risk"],
  },
  {
    id: "academy",
    title: "AZKAR Academy",
    description: "Learning pathways and competency practice",
    personas: ["training", "executive", "adaptive", "assessor"],
  },
  {
    id: "regulatory",
    title: "Shariah and regulatory",
    description: "Authority, dalil, fiqh and fatwa research",
    personas: ["shariah", "fiqh", "fatwa"],
  },
  {
    id: "knowledge",
    title: "Halal assurance",
    description: "HAS, IHCS and ingredient assurance",
    personas: ["has", "ihcs", "ingredients"],
  },
  {
    id: "controlled-documents",
    title: "Document studio",
    description: "Controlled evidence and document preparation",
    personas: ["documents", "laboratory"],
  },
  {
    id: "team-compliance",
    title: "Supply chain",
    description: "Warehouse, logistics and traceability",
    personas: ["logistics", "traceability"],
  },
] as const;
export type Button =
  | { text: string; callback_data: string }
  | { text: string; url: string }
  | { text: string; web_app: { url: string } };
export type Screen = { text: string; rows: Button[][] };
const button = (text: string, callback_data: string): Button => ({ text, callback_data });
const home = () => [button("Main workspace", "az:home")];
const rowsOf = (items: Button[], size = 2) =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, i) =>
    items.slice(i * size, i * size + size),
  );
export function workspaceScreen(action: string, webOrigin?: string | null): Screen | null {
  const url = (route: string) => {
    if (!webOrigin) return null;
    try {
      const u = new URL(webOrigin);
      if (u.protocol !== "https:" || u.username || u.password || u.search || u.hash) return null;
      return new URL("/" + route, u.origin).toString();
    } catch {
      return null;
    }
  };
  const mini = url("telegram-workspace");
  if (action === "az:home")
    return {
      text: "AZKAR | HALAL INTELLIGENCE & ASSURANCE\n\nYour professional workspace\nRegulatory intelligence · Certification preparation · Assurance · Learning\n\nChoose a service area below. Detailed records and formal actions require AZKAR sign-in.",
      rows: [
        ...(mini ? [[{ text: "Launch AZKAR workspace", web_app: { url: mini } } as Button]] : []),
        ...rowsOf(desks.map((d) => button(d.title, "az:d:" + d.id))),
        [button("My account", "az:account"), button("Learning paths", "az:courses")],
        [button("Practice lab", "az:practice"), button("Privacy", "az:privacy")],
      ],
    };
  if (action === "az:account")
    return {
      text: "YOUR AZKAR ACCOUNT\nConnect your own Telegram conversation to your authenticated AZKAR account. Only personal activity totals are returned here. Detailed records remain in the web workspace.",
      rows: [
        [button("Pair account", "az:link"), button("My activity", "az:summary")],
        ...(url("telegram")
          ? [[{ text: "Manage connection", url: url("telegram")! } as Button]]
          : []),
        home(),
      ],
    };
  if (action === "az:courses")
    return {
      text: "AZKAR ACADEMY\nChoose an internal learning pathway. Formal examinations, progress and accreditation decisions are not part of this public preview.",
      rows: [
        ...rowsOf(
          curricula.map((c) => button(c.title, "az:c:" + c.id)),
          1,
        ),
        home(),
      ],
    };
  if (action === "az:practice")
    return {
      text: "PRACTICE LAB | Scenario 01\nA warehouse receives a lot with an unreadable identity label and cannot match it to the approved receiving record. What is the safest immediate action?\n\nThis is an original illustrative exercise, not a formal examination.",
      rows: [
        [button("Release on supplier assurance", "az:p:0")],
        [button("Hold and verify lot identity", "az:p:1")],
        [button("Relabel without verification", "az:p:2")],
        home(),
      ],
    };
  if (/^az:p:[012]$/.test(action))
    return {
      text:
        (action === "az:p:1" ? "Correct. " : "Review required. ") +
        "Hold the affected lot, preserve its identity and records, investigate the discrepancy, and obtain authorized disposition before release. Verify scheme-specific requirements with the responsible specialist.\n\nThis practice result is not recorded as formal competency.",
      rows: [
        [button("Try again", "az:practice"), button("Logistics desk", "az:d:team-compliance")],
        home(),
      ],
    };
  if (action.startsWith("az:d:")) {
    const d = desks.find((x) => "az:d:" + x.id === action);
    if (!d) return null;
    return {
      text:
        d.title.toUpperCase() +
        "\n" +
        d.description +
        "\n\nChoose a specialist. Ask a general public question; do not upload confidential evidence.",
      rows: [
        ...rowsOf(d.personas.map((p) => button(specialistLabels[p], "az:s:" + p))),
        ...(d.id === "academy" ? [[button("Learning paths", "az:courses")]] : []),
        ...(url(d.id) ? [[{ text: "Open " + d.title, url: url(d.id)! } as Button]] : []),
        home(),
      ],
    };
  }
  return null;
}
export function callbackCommand(data: string): string | null {
  if (data === "az:link") return "/link";
  if (data === "az:summary") return "/myaccount";
  if (data === "az:privacy") return "/privacy";
  if (data.startsWith("az:s:") && specialistIds.includes(data.slice(5) as Specialist))
    return "/" + data.slice(5);
  if (data.startsWith("az:c:") && curricula.some((c) => c.id === data.slice(5)))
    return "/course " + data.slice(5);
  return null;
}
export function privateCallback(
  data: unknown,
  from: unknown,
  chat: unknown,
  type: unknown,
): data is string {
  return (
    typeof data === "string" &&
    data.length <= 64 &&
    Number.isSafeInteger(from) &&
    from === chat &&
    type === "private" &&
    (workspaceScreen(data) !== null || callbackCommand(data) !== null)
  );
}
