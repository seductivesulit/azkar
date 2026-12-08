import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { isSameOrigin } from "@/lib/api/preparation-origin";
import { can } from "@/lib/domain/rbac";
import {
  documentDesk,
  openDocument,
  createDocument,
  changeDocument,
  documentEvidence,
  documentExport,
} from "@/lib/data/azkar-controlled-documents";
import { generateControlledDocument } from "@/lib/data/azkar-document-studio";
export const dynamic = "force-dynamic";
async function ctx() {
  const r = await resolveApiSession();
  if (!r.ok) return r;
  const s = r.session;
  if (!s.organizationId || !can(s.role, "documents:view"))
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  return {
    ok: true as const,
    actor: { org: s.organizationId, user: s.context.user.id, role: s.role },
  };
}
function err(e: unknown) {
  const m = e instanceof Error ? e.message : "Invalid request";
  return NextResponse.json(
    {
      error:
        m === "FORBIDDEN" ? "Forbidden" : m === "CONFLICT" ? "Document changed; reload first" : m,
    },
    { status: m === "FORBIDDEN" ? 403 : m === "CONFLICT" ? 409 : 400 },
  );
}
export async function GET(req: Request) {
  const r = await ctx();
  if (!r.ok) return r.response;
  const q = new URL(req.url).searchParams,
    id = q.get("id"),
    file = q.get("file"),
    format = q.get("format");
  try {
    if (id && file) {
      const f = await documentEvidence(r.actor, id, file);
      if (!f) return NextResponse.json({ error: "Evidence unavailable" }, { status: 404 });
      return new Response(new Uint8Array(f.content), {
        headers: {
          "Content-Type": f.mime,
          "Content-Disposition":
            'attachment; filename="' + f.name.replace(/[^a-zA-Z0-9_.-]/g, "_") + '"',
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }
    if (id && format) {
      if (format !== "docx" && format !== "xlsx" && format !== "pdf") throw Error("Invalid format");
      const version = q.has("version") ? Number(q.get("version")) : null;
      if (version !== null && (!Number.isInteger(version) || version < 0))
        throw Error("Invalid version");
      const d = await documentExport(r.actor, id, version);
      if (!d) return NextResponse.json({ error: "Document not found" }, { status: 404 });
      const bytes = await generateControlledDocument(d.title, d.sections, format);
      return new Response(new Uint8Array(bytes), {
        headers: {
          "Content-Type":
            format === "pdf"
              ? "application/pdf"
              : format === "docx"
                ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "Content-Disposition":
            'attachment; filename="AZKAR-controlled-' + id + "." + format + '"',
          "Cache-Control": "no-store",
        },
      });
    }
    const data = id ? await openDocument(r.actor, id) : await documentDesk(r.actor);
    return NextResponse.json(data ?? { error: "Document not found" }, {
      status: data ? 200 : 404,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (e) {
    return err(e);
  }
}
export async function POST(req: Request) {
  const r = await ctx();
  if (!r.ok) return r.response;
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  try {
    const raw = await req.text();
    if (raw.length > 300000)
      return NextResponse.json({ error: "Request too large" }, { status: 413 });
    const b = JSON.parse(raw),
      id = new URL(req.url).searchParams.get("id"),
      data = id ? await changeDocument(r.actor, id, b) : await createDocument(r.actor, b);
    return NextResponse.json(data ?? { error: "Document not found" }, {
      status: data ? (id ? 200 : 201) : 404,
    });
  } catch (e) {
    return err(e);
  }
}
