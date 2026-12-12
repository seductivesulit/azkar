import { caseScope } from "@/lib/data/preparation-cases";
import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { can } from "@/lib/domain/rbac";
import { isMode } from "@/lib/domain/preparation";
import { loadPreparation } from "@/lib/data/preparation";
import { formats, mime, generatePreparation, type Format } from "@/lib/data/preparation-export";
import { generateTemplate } from "@/lib/data/azkar-document-studio";
import { findTemplate } from "@/lib/domain/azkar-document-templates";
import { clauseCoverage } from "@/lib/data/azkar-clause-register";
import { reviewSummary } from "@/lib/data/azkar-evidence-review";
import { readEvidence } from "@/lib/data/preparation-evidence";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const r = await resolveApiSession();
  if (!r.ok) return r.response;
  if (!r.session.organizationId || !can(r.session.role, "compliance:export"))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const params = new URL(req.url).searchParams;
  const mode = params.get("mode"),
    format = params.get("format") as Format;
  if (!isMode(mode) || !formats.includes(format))
    return NextResponse.json({ error: "Invalid format or mode" }, { status: 400 });
  const scope = await caseScope(
    r.session.organizationId,
    r.session.context.user.id,
    mode,
    params.get("case"),
  );
  if (!scope) return NextResponse.json({ error: "Case not found" }, { status: 404 });
  try {
    const w = await loadPreparation(r.session.organizationId, r.session.context.user.id, scope);
    if (w.revision === 0)
      return NextResponse.json({ error: "Save workspace before exporting" }, { status: 409 });
    const template = params.get("template");
    if (template) {
      if (!findTemplate(template) || format === "zip")
        return NextResponse.json({ error: "Invalid document template or format" }, { status: 400 });
      const bytes = await generateTemplate(w, mode, template, format);
      return new Response(new Uint8Array(bytes), {
        headers: {
          "Content-Type": mime[format],
          "Content-Disposition":
            'attachment; filename="AZKAR-' + template + "-r" + w.revision + "." + format + '"',
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }
    const evidence =
      format === "zip"
        ? await readEvidence(r.session.organizationId, r.session.context.user.id, scope)
        : [];
    const review =
      mode === "application"
        ? await reviewSummary(r.session.organizationId, r.session.context.user.id, scope)
        : null;
    const bytes = await generatePreparation(
      w,
      mode,
      format,
      evidence,
      review?.revision === w.revision ? review : null,
      await clauseCoverage(r.session.organizationId, w),
    );
    const name =
      (mode === "practice" ? "AZKAR-Mock-Audit" : "AZKAR-Halal-Application") +
      "-r" +
      w.revision +
      "." +
      format;
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": mime[format],
        "Content-Disposition": 'attachment; filename="' + name + '"',
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "Document export failed" }, { status: 500 });
  }
}
