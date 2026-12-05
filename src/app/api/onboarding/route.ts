import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { prisma } from "@/lib/db";
import {
  dismissOnboarding,
  loadOnboardingContext,
  persistOnboardingStep,
} from "@/lib/data/onboarding";
import { PERSISTED_ONBOARDING_STEPS } from "@/lib/domain/onboarding";

export async function GET() {
  const result = await resolveApiSession();
  if (!result.ok) return result.response;

  const { user, organizationId } = result.session.context;
  const context = await loadOnboardingContext(user.id, organizationId);

  return NextResponse.json({
    visible: true,
    steps: context.state,
    applicableSteps: context.applicableSteps,
    effectiveRegime: context.regime,
    phase1Complete: context.progress.phase1Complete,
    phase2Complete: context.progress.phase2Complete,
    progressPercent: context.progress.percent,
    fullyCompleted: context.progress.fullyCompleted,
    dismissedAt: context.dismissedAt?.toISOString() ?? null,
    isUserHe: user.isHalalExecutive === true,
    heRequiredByRegime: context.regime !== "IHCS",
  });
}

export async function PATCH(request: Request) {
  const result = await resolveApiSession();
  if (!result.ok) return result.response;

  const body = (await request.json().catch(() => ({}))) as {
    step?: string;
    action?: string;
  };

  const { user, organizationId } = result.session.context;

  if (body.action === "dismiss") {
    await dismissOnboarding(user.id, organizationId);
    return NextResponse.json({ success: true, dismissed: true });
  }

  if (!body.step || !PERSISTED_ONBOARDING_STEPS.includes(body.step as never)) {
    return NextResponse.json({ error: "INVALID_PAYLOAD" }, { status: 400 });
  }

  const existed = await prisma.user_onboardings.findFirst({ where: { userId: user.id } });
  await persistOnboardingStep(user.id, organizationId, body.step as never);

  const context = await loadOnboardingContext(user.id, organizationId);

  return NextResponse.json({
    success: true,
    steps: context.state,
    applicableSteps: context.applicableSteps,
    effectiveRegime: context.regime,
    progressPercent: context.progress.percent,
    fullyCompleted: context.progress.fullyCompleted,
    existing: Boolean(existed),
  });
}
