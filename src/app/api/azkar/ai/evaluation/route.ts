import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { isSameOrigin } from "@/lib/api/preparation-origin";
import { can } from "@/lib/domain/rbac";
import { permitAuthAttempt } from "@/lib/auth/throttle";
import { fixtureById } from "@/lib/ai/governance/evaluation-fixtures";
import { evaluateFixture } from "@/lib/ai/orchestration/evaluate";
import { reserveQuota, auditEvaluation } from "@/lib/ai/orchestration/db-ledger";
import { selectGroundedExtracts } from "@/lib/ai/orchestration/local-grounded";
import { generateAgentAnswer } from "@/lib/domain/azkar-agent";
import { jsonRequest, vectors } from "@/lib/ai/providers/http";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const response = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
export async function POST(req: Request) {
  const r = await resolveApiSession();
  if (!r.ok) return r.response;
  const { organizationId, role, context } = r.session;
  if (!organizationId || !can(role, "training_plans:manage") || !isSameOrigin(req))
    return response({ error: "Forbidden" }, 403);
  try {
    const raw = await req.text();
    if (raw.length > 1000) return response({ error: "Invalid evaluation" }, 400);
    const b = JSON.parse(raw);
    if (
      !b ||
      Object.keys(b).some(
        (k) => !["fixtureId", "provider", "confirmExternal", "advanced"].includes(k),
      ) ||
      b.confirmExternal !== true ||
      !["ollama", "groq", "cloudflare", "nvidia", "openrouter"].includes(b.provider) ||
      typeof b.fixtureId !== "string"
    )
      return response({ error: "Invalid evaluation" }, 400);
    const f = fixtureById(b.fixtureId);
    if (!f) return response({ error: "Unknown server-owned fixture" }, 400);
    if (
      !(await permitAuthAttempt("ai-evaluation", organizationId + ":" + context.user.id, 6, 60000))
    )
      return response({ error: "Evaluation rate limit" }, 429);
    if (b.provider === "ollama") {
      if (f.task === "embedding") {
        const x = await jsonRequest(
          "http://127.0.0.1:11434/api/embed",
          "local-only",
          { model: "bge-m3:latest", input: [...f.evidence], truncate: false },
          30000,
        );
        const v = vectors(x.embeddings, f.evidence.length, 1024);
        return response({
          status: "passed",
          provider: "ollama",
          kind: "embedding",
          model: "bge-m3:latest",
          dimensions: v[0].length,
          count: v.length,
        });
      }
      if (f.task === "rerank")
        return response({ status: "unavailable", reason: "Local rerank adapter not qualified" });
      const evidence = f.evidence.map((text, i) => ({ number: i + 1, text }));
      const v = await selectGroundedExtracts(
        "Synthetic evaluation. Select exact source excerpts only.",
        f.question,
        evidence,
      );
      return response({
        status: "passed",
        provider: "ollama",
        kind: "chat",
        model: "qwen3:4b",
        extracts: v.extracts,
        usage: v.usage,
      });
    }
    if (b.advanced === true) {
      if (b.provider !== "nvidia" || f.id !== "synthetic-synthesis")
        return response({ error: "Advanced agent requires the NVIDIA synthesis fixture" }, 400);
      const e = process.env;
      if (
        e.AZKAR_AI_ENVIRONMENT !== "uat" ||
        e.AZKAR_AI_EVALUATION_ENABLED !== "1" ||
        e.AZKAR_NVIDIA_FREE_ACCOUNT_VERIFIED !== "1" ||
        !e.NVIDIA_API_KEY
      )
        return response({
          status: "disabled",
          reason: "Free-account authorization and evaluation opt-in required",
        });
      const now = Date.now();
      if (
        !(await reserveQuota([
          {
            bucket: "nvidia:minute:requests",
            window: Math.floor(now / 60000),
            amount: 5,
            limit: 5,
          },
          {
            bucket: "nvidia:day:requests",
            window: Math.floor(now / 86400000),
            amount: 5,
            limit: 10,
          },
        ]))
      )
        return response({ status: "quota-exhausted" });
      const evidence = f.evidence.map((text, i) => ({
        number: i + 1,
        title: "Synthetic UAT evidence",
        source: f.id,
        sha256: "",
        locator: "Fixture " + (i + 1),
        kind: "synthetic",
        reviewStatus: "test only",
        text,
      }));
      const v = await generateAgentAnswer(
        "nvidia",
        "Synthetic evaluation only. Do not claim regulatory authority. Cite the supplied fictional records.",
        f.question,
        evidence,
        { ...e, NVIDIA_MODEL: "nvidia/nemotron-3.5-lightning-30b-a3b" },
      );
      return response({
        status: "completed",
        provider: "nvidia",
        kind: "advanced-agentic",
        model: v.model,
        structured: v.structured,
        observedReferences: v.observedReferences,
        usage: v.usage,
        notice: "Synthetic response; not an independently validated regulatory finding",
      });
    }
    const v = await evaluateFixture({
      fixtureId: f.id,
      authorized: true,
      externalConsent: true,
      env: process.env,
      reserve: reserveQuota,
      audit: auditEvaluation,
      provider: b.provider,
    });
    if (!v)
      return response({
        status: "unavailable",
        reason: "No qualified permitted model, quota or runtime credential",
      });
    if (v.kind === "chat")
      return response({
        status: "completed",
        provider: v.provider,
        model: v.model,
        kind: v.kind,
        structured: v.structured,
        usage: v.usage,
        notice: "Synthetic evaluation only; claim entailment not certified",
      });
    return response({
      status: "completed",
      provider: v.provider,
      model: v.model,
      kind: v.kind,
      namespace: v.namespace,
      count: v.result.length,
      notice: "Synthetic evaluation only",
    });
  } catch {
    return response(
      { status: "failed", reason: "Evaluation failed validation or provider request" },
      503,
    );
  }
}
