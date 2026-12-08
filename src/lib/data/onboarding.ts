import { prisma } from "@/lib/db";
import {
  applicableStepsForRegime,
  computeProgress,
  parseStepFlag,
  PERSISTED_ONBOARDING_STEPS,
  type OnboardingStepState,
  type PersistedOnboardingStep,
} from "@/lib/domain/onboarding";
import { deriveEffectiveRegime, type EffectiveRegime } from "@/lib/domain/regime";

/**
 * `User_onboardings.userId` is not unique in the recovered model, so records
 * are located by user and created only when absent.
 */
export async function persistOnboardingStep(
  userId: string,
  organizationId: string,
  step: PersistedOnboardingStep,
): Promise<void> {
  const existing = await prisma.user_onboardings.findFirst({ where: { userId } });
  if (existing) {
    await prisma.user_onboardings.update({
      where: { id: existing.id },
      data: { [step]: "true" } as never,
    });
    return;
  }
  await prisma.user_onboardings.create({
    data: { userId, organizationId, [step]: "true" } as never,
  });
}

export async function dismissOnboarding(userId: string, organizationId: string): Promise<void> {
  const existing = await prisma.user_onboardings.findFirst({ where: { userId } });
  if (existing) {
    await prisma.user_onboardings.update({
      where: { id: existing.id },
      data: { dismissed: true, dismissedAt: new Date() },
    });
    return;
  }
  await prisma.user_onboardings.create({
    data: { userId, organizationId, dismissed: true, dismissedAt: new Date() },
  });
}

export interface OnboardingRecordMeta {
  id: string | null;
  userId: string | null;
  organizationId: string | null;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface OnboardingContext {
  state: OnboardingStepState;
  applicableSteps: ReturnType<typeof applicableStepsForRegime>;
  regime: EffectiveRegime;
  progress: ReturnType<typeof computeProgress>;
  dismissedAt: Date | null;
  record: OnboardingRecordMeta;
}

export async function loadOnboardingContext(
  userId: string,
  organizationId: string,
): Promise<OnboardingContext> {
  const [onboarding, organization, draftCount] = await Promise.all([
    prisma.user_onboardings.findFirst({ where: { userId } }),
    prisma.organizations.findUnique({
      where: { id: organizationId },
      select: {
        mhmsMode: true,
        jakimScheme: true,
        industryCategory: true,
        brandEstablishmentCount: true,
      },
    }),
    prisma.certificates.count({
      where: { organizationId, status: "DRAFT", archivedAt: null },
    }),
  ]);

  const record = (onboarding ?? {}) as unknown as Record<string, unknown>;
  const state = Object.fromEntries(
    PERSISTED_ONBOARDING_STEPS.map((step) => [step, parseStepFlag(record[step])]),
  ) as OnboardingStepState;
  state.firstDraft = draftCount > 0;

  const regime = deriveEffectiveRegime({
    mhmsMode: organization?.mhmsMode ?? null,
    jakimScheme: organization?.jakimScheme ?? null,
    industryCategory: organization?.industryCategory ?? null,
    brandEstablishmentCount: organization?.brandEstablishmentCount ?? null,
  });

  const applicableSteps = applicableStepsForRegime(regime);

  return {
    state,
    applicableSteps,
    regime,
    progress: computeProgress(state, applicableSteps),
    dismissedAt: onboarding?.dismissedAt ?? null,
    record: {
      id: onboarding?.id ?? null,
      userId: onboarding?.userId ?? userId,
      organizationId: onboarding?.organizationId ?? organizationId,
      createdAt: onboarding?.createdAt ?? null,
      updatedAt: onboarding?.updatedAt ?? null,
    },
  };
}
