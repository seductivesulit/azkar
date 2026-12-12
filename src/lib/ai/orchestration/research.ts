import { researchPlan, discoveryDomains, discoveryUrl } from "../governance/research-policy";
import type { Specialist } from "../../domain/azkar-specialist-prompts";
import type { Reserve } from "./quota";
import { jsonRequest } from "../providers/http";
export async function research(
  question: string,
  persona: Specialist,
  count: number,
  reserve: Reserve,
  env = process.env,
  request: typeof fetch = fetch,
) {
  const plan = researchPlan(question, persona, count);
  if (!plan.needed) return { status: "not-triggered", candidates: [], checkedAt: null, notice: "" };
  const registered = plan.publishers.map((p) => ({
    title: p.title,
    url: p.url,
    status: "registered; current status unverified",
  }));
  if (
    env.AZKAR_TAVILY_FREE_ACCOUNT_VERIFIED !== "1" ||
    !env.TAVILY_API_KEY ||
    env.AZKAR_ENABLE_WEB_SEARCH !== "1"
  )
    return {
      status: "discovery-unconfigured",
      candidates: registered,
      checkedAt: null,
      notice:
        "Live search unavailable; these are publisher register links, not a current-status verification.",
    };
  const now = new Date(),
    month = now.getUTCFullYear() * 12 + now.getUTCMonth(),
    minute = Math.floor(now.getTime() / 60000);
  if (
    !(await reserve([
      { bucket: "tavily:month", window: month, amount: 3, limit: 800 },
      { bucket: "tavily:minute", window: minute, amount: 3, limit: 12 },
    ]))
  )
    return {
      status: "quota-exhausted",
      candidates: registered,
      checkedAt: null,
      notice: "Search quota unavailable; current status remains unverified.",
    };
  const results = await Promise.allSettled(
    plan.queries.map((query) =>
      jsonRequest(
        "https://api.tavily.com/search",
        env.TAVILY_API_KEY!,
        {
          query,
          search_depth: "basic",
          auto_parameters: false,
          include_answer: false,
          include_raw_content: false,
          include_domains: discoveryDomains,
          max_results: 4,
        },
        10000,
        request,
      ),
    ),
  );
  const urls = new Map<string, { title: string; url: string; status: string }>();
  for (const item of results)
    if (item.status === "fulfilled" && Array.isArray(item.value?.results)) {
      for (const r of item.value.results.slice(0, 4)) {
        const url = discoveryUrl(r?.url);
        if (url && typeof r.title === "string")
          urls.set(url, {
            title: r.title.slice(0, 180),
            url,
            status:
              "search discovery only; primary text, effective date and applicability not verified",
          });
      }
    }
  return {
    status: results.every((r) => r.status === "fulfilled")
      ? "discovery-complete"
      : "discovery-partial",
    candidates: [...urls.values(), ...registered].slice(0, 12),
    checkedAt: now.toISOString(),
    notice:
      "Search results are discovery only. No search snippet is treated as regulatory evidence.",
  };
}
