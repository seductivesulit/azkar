import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { isSameOrigin } from "@/lib/api/preparation-origin";
import { can } from "@/lib/domain/rbac";
import { conversation, recordTurn } from "@/lib/data/azkar-conversations";
import { prisma } from "@/lib/db";
import { resolveAiProcessingMode, processingConfirmed } from "@/lib/domain/azkar-ai-processing";
import { askAzkar, personas, type Persona } from "@/lib/data/azkar-ai";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(req: Request) {
  const r = await resolveApiSession();
  if (!r.ok) return r.response;
  const { organizationId, role, context } = r.session;
  if (!organizationId || !can(role, "dashboard:view"))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  try {
    const raw = await req.text();
    if (raw.length > 12000)
      return NextResponse.json({ error: "Question too long" }, { status: 413 });
    const b = JSON.parse(raw);
    if (
      !b ||
      typeof b !== "object" ||
      Array.isArray(b) ||
      !personas.includes(b.persona) ||
      typeof b.question !== "string" ||
      b.question.trim().length < 4 ||
      b.question.length > 3000 ||
      !["en", "ms", "ar", "zh"].includes(b.language) ||
      !["beginner", "intermediate", "advanced"].includes(b.difficulty) ||
      !processingConfirmed(resolveAiProcessingMode(process.env), b) ||
      (b.context !== undefined && (typeof b.context !== "string" || b.context.length > 2200))
    )
      return NextResponse.json(
        { error: "Invalid request or required processing confirmation missing" },
        { status: 400 },
      );

    const minute = Math.floor(Date.now() / 60000);
    const n =
      await prisma.$executeRaw`INSERT INTO "AzkarAiUsage" ("organizationId","userId","minute","count") VALUES (${organizationId},${context.user.id},${minute},1) ON CONFLICT("organizationId","userId","minute") DO UPDATE SET "count"="AzkarAiUsage"."count"+1 WHERE "AzkarAiUsage"."count"<5`;
    if (n !== 1)
      return NextResponse.json(
        { error: "AI request limit reached; try again shortly" },
        { status: 429 },
      );
    const save = b.saveConversation === true;
    let thread: string | null = null;
    let revision = 0;
    let prior = String(b.context ?? "");
    if (save && b.threadId != null) {
      if (typeof b.threadId !== "string")
        return NextResponse.json({ error: "Invalid conversation" }, { status: 400 });
      const stored = await conversation(organizationId, context.user.id, b.threadId);
      if (!stored) return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
      if (stored.revision >= 50 || b.threadRevision !== stored.revision)
        return NextResponse.json(
          { error: "Conversation changed or reached its turn limit; open a new conversation" },
          { status: 409 },
        );
      thread = stored.id;
      revision = stored.revision;
      prior = stored.turns
        .slice(-2)
        .map((t) => t.question + "\n" + t.result.structured.summary)
        .join("\n")
        .slice(-2200);
    }
    const result = await askAzkar(
      b.persona as Persona,
      b.question.trim(),
      b.language,
      b.difficulty,
      prior,
      organizationId,
      b.confirmExternal === true,
    );
    const saved = save
      ? await recordTurn(
          organizationId,
          context.user.id,
          thread,
          revision,
          b.persona,
          b.question.trim(),
          result,
        )
      : null;
    return NextResponse.json(
      { ...result, conversation: saved },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    const code = e instanceof Error ? e.message : "";
    if (code === "CONVERSATION_CONFLICT" || code === "CONVERSATION_LIMIT")
      return NextResponse.json(
        { error: "Saved conversation changed or limit reached; start a new conversation." },
        { status: 409 },
      );
    if (code === "AI_PROVIDER_429")
      return NextResponse.json(
        {
          error: "AI provider request limit reached. Please retry after the provider limit resets.",
        },
        { status: 429, headers: { "Retry-After": "60" } },
      );
    return NextResponse.json(
      {
        error:
          code === "AI_NOT_CONFIGURED"
            ? "AI provider is not configured"
            : code.startsWith("AI_PROVIDER_")
              ? "AI provider unavailable (" + code.slice(12) + ")"
              : "Unable to generate a grounded response",
      },
      { status: 503 },
    );
  }
}
