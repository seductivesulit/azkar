import { publisherRegister } from "../../domain/azkar-regulatory";
import type { Specialist } from "../../domain/azkar-specialist-prompts";
const topics: Partial<Record<Specialist, string>> = {
  logistics: "MS 2400 halal logistics warehouse transportation",
  has: "MHMS halal assurance system",
  ihcs: "MHMS internal halal control system",
  ingredients: "JAKIM halal ingredients suppliers",
  fiqh: "Malaysia fatwa halal food",
  shariah: "Malaysia halal fatwa",
  fatwa: "Malaysia gazetted halal fatwa",
  laboratory: "Malaysia halal laboratory testing",
  amendment: "JAKIM MPPHM halal certification circular",
  surveillance: "JAKIM halal certification recognition withdrawal",
  application: "JAKIM MPPHM certification application",
  auditor: "JAKIM halal internal audit",
  clause: "Malaysia halal standard clause",
};
export function researchPlan(question: string, persona: Specialist, count: number) {
  const current =
    /\b(latest|current|today|recent|amend\w*|supersed\w*|withdraw\w*|recall|2026|2027|terkini|pindaan|semasa|terbaharu|tarik balik)\b/i.test(
      question,
    );
  const topic = topics[persona] ?? "Malaysia JAKIM halal certification requirements";
  const domain = /\b(ms\s*2400|warehouse|logistics|gudang|transport)\b/i.test(question)
    ? "MS 2400 halal supply chain"
    : /\b(mhms|has|ihcs)\b/i.test(question)
      ? "MHMS halal management system"
      : topic;
  return {
    needed: current || count < 2,
    current,
    queries: [
      domain + " official Malaysia JAKIM standard",
      domain + " amendment circular effective date supersession",
      domain + " scope exception jurisdiction contradiction",
    ],
    publishers: publisherRegister
      .filter((x) => /JAKIM|Standards Malaysia|KPDN/.test(x.publisher))
      .filter((x) =>
        domain.includes("2400")
          ? x.id.startsWith("ms2400") || x.id.startsWith("phm")
          : domain.includes("MHMS")
            ? x.id === "mhms" || x.id.startsWith("phm")
            : x.id === "mpphm" || x.id.startsWith("phm"),
      )
      .slice(0, 4),
  };
}
export const discoveryDomains = [
  "halal.gov.my",
  "islam.gov.my",
  "jsm.gov.my",
  "kpdn.gov.my",
  "agc.gov.my",
  "moh.gov.my",
  "npra.gov.my",
  "dvs.gov.my",
];
export function discoveryUrl(raw: unknown) {
  if (typeof raw !== "string" || raw.length > 1500) return null;
  try {
    const u = new URL(raw);
    if (
      u.protocol !== "https:" ||
      u.username ||
      u.password ||
      u.port ||
      !discoveryDomains.some((d) => u.hostname === d || u.hostname.endsWith("." + d))
    )
      return null;
    u.hash = "";
    return u.toString();
  } catch {
    return null;
  }
}
