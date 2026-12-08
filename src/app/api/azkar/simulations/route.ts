import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { can } from "@/lib/domain/rbac";
import { isSameOrigin } from "@/lib/api/preparation-origin";
import {
  simulations,
  simulation,
  createSimulation,
  saveSimulation,
} from "@/lib/data/azkar-simulations";
export const dynamic = "force-dynamic";
async function context() {
  const r = await resolveApiSession();
  if (!r.ok) return r;
  const { organizationId, role, context } = r.session;
  if (!organizationId || !can(role, "dashboard:view"))
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  return { ok: true as const, org: organizationId, user: context.user.id };
}
export async function GET(req: Request) {
  const r = await context();
  if (!r.ok) return r.response;
  const id = new URL(req.url).searchParams.get("id");
  const data = id ? await simulation(r.org, r.user, id) : await simulations(r.org, r.user);
  return NextResponse.json(data ?? { error: "Session not found" }, {
    status: data ? 200 : 404,
    headers: { "Cache-Control": "no-store" },
  });
}
export async function POST(req: Request) {
  const r = await context();
  if (!r.ok) return r.response;
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  try {
    const raw = await req.text();
    if (raw.length > 150000)
      return NextResponse.json({ error: "Request too large" }, { status: 413 });
    const b = JSON.parse(raw),
      id = new URL(req.url).searchParams.get("id");
    const data = id
      ? await saveSimulation(r.org, r.user, id, b)
      : await createSimulation(r.org, r.user, b);
    return NextResponse.json(data ?? { error: "Session not found" }, {
      status: data ? (id ? 200 : 201) : 404,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Invalid request";
    return NextResponse.json(
      {
        error:
          msg === "SESSION_CONFLICT" ? "Session changed or finalized; reload before saving" : msg,
      },
      { status: msg === "SESSION_CONFLICT" ? 409 : 400 },
    );
  }
}
