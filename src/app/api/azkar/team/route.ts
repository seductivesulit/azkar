import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { isSameOrigin } from "@/lib/api/preparation-origin";
import { can } from "@/lib/domain/rbac";
import {
  teamBoard,
  teamHistory,
  createTeamTask,
  changeTeamTask,
  maintenance,
} from "@/lib/data/azkar-team";
export const dynamic = "force-dynamic";
async function ctx() {
  const r = await resolveApiSession();
  if (!r.ok) return r;
  const s = r.session;
  if (!s.organizationId || !can(s.role, "dashboard:view"))
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  return {
    ok: true as const,
    actor: { org: s.organizationId, user: s.context.user.id, role: s.role },
  };
}
export async function GET(req: Request) {
  const r = await ctx();
  if (!r.ok) return r.response;
  const q = new URL(req.url).searchParams,
    id = q.get("id");
  const data = id
    ? await teamHistory(r.actor, id)
    : q.get("maintenance") === "1"
      ? await maintenance(r.actor)
      : await teamBoard(r.actor);
  return NextResponse.json(data ?? { error: "Task not found" }, {
    status: data ? 200 : 404,
    headers: { "Cache-Control": "no-store" },
  });
}
export async function POST(req: Request) {
  const r = await ctx();
  if (!r.ok) return r.response;
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  try {
    const raw = await req.text();
    if (raw.length > 20000)
      return NextResponse.json({ error: "Request too large" }, { status: 413 });
    const b = JSON.parse(raw),
      id = new URL(req.url).searchParams.get("id");
    const data = id ? await changeTeamTask(r.actor, id, b) : await createTeamTask(r.actor, b);
    return NextResponse.json(data ?? { error: "Task not found" }, {
      status: data ? (id ? 200 : 201) : 404,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Invalid request";
    return NextResponse.json(
      {
        error:
          msg === "FORBIDDEN"
            ? "Not authorized for this action"
            : msg === "CONFLICT"
              ? "Task changed; reload before editing"
              : msg,
      },
      { status: msg === "FORBIDDEN" ? 403 : msg === "CONFLICT" ? 409 : 400 },
    );
  }
}
