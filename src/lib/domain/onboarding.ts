/**
 * Onboarding model.
 *
 * The 13 tracked steps come from the `User_onboardings` Prisma model; the
 * applicable-step ordering and the `progressPercent` semantics were captured
 * from the live `/api/onboarding` response.
 */

/**
 * Steps persisted on `User_onboardings`. `firstDraft` is absent from the
 * recovered model because it is derived from the draft-certificate table.
 */
export const PERSISTED_ONBOARDING_STEPS = [
  "orgProfileCompleted",
  "heDesignated",
  "teamInvited",
  "firstCertificate",
  "firstDocument",
  "firstSupplier",
  "firstAudit",
  "dashboardViewed",
  "ihcsManualCreated",
  "halalPolicyActive",
  "rawMaterialsMapped",
  "firstBatchTraced",
] as const;

export const ONBOARDING_STEPS = [
  ...PERSISTED_ONBOARDING_STEPS.slice(0, 3),
  "firstDraft",
  ...PERSISTED_ONBOARDING_STEPS.slice(3),
] as const;

export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];
export type PersistedOnboardingStep = (typeof PERSISTED_ONBOARDING_STEPS)[number];

export type OnboardingStepState = Record<OnboardingStep, boolean>;

export const EMPTY_ONBOARDING_STATE: OnboardingStepState = Object.fromEntries(
  ONBOARDING_STEPS.map((step) => [step, false]),
) as OnboardingStepState;

/**
 * The recovered model stores every flag as a nullable string, so `"false"`
 * must not be coerced to true.
 */
export function parseStepFlag(value: unknown): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  if (typeof value === "string") return value === "true" || value === "1";
  return false;
}

/**
 * Steps that apply to a HAS-regime organisation, in the order the production
 * API returned them. The first four are the dashboard's onboarding strip.
 */
export const HAS_APPLICABLE_STEPS: OnboardingStep[] = [
  "heDesignated",
  "firstDraft",
  "firstCertificate",
  "dashboardViewed",
  "orgProfileCompleted",
  "teamInvited",
  "firstDocument",
  "firstAudit",
  "firstSupplier",
];

export const IHCS_APPLICABLE_STEPS: OnboardingStep[] = [
  "heDesignated",
  "firstDraft",
  "firstCertificate",
  "dashboardViewed",
  "orgProfileCompleted",
  "teamInvited",
  "firstDocument",
  "firstAudit",
  "firstSupplier",
];

export const DASHBOARD_ONBOARDING_CARDS: OnboardingStep[] = [
  "heDesignated",
  "firstDraft",
  "firstCertificate",
  "dashboardViewed",
];

export interface OnboardingStepMeta {
  step: OnboardingStep;
  title: string;
  description: string;
  href: string;
  minutes: number;
  required: boolean;
  locked: boolean;
}

export const ONBOARDING_STEP_META: Record<OnboardingStep, OnboardingStepMeta> = {
  orgProfileCompleted: {
    step: "orgProfileCompleted",
    title: "Complete your organisation profile",
    description: "Your scheme, size and sites determine which MHMS requirements apply.",
    href: "/settings?tab=organization",
    minutes: 2,
    required: true,
    locked: false,
  },
  heDesignated: {
    step: "heDesignated",
    title: "Designate your Halal Executive",
    description:
      "Required under MHMS 2020. Unlocks certificate registration, audits and NCRs — and counts toward your score.",
    href: "/settings?tab=organization",
    minutes: 1,
    required: true,
    locked: false,
  },
  teamInvited: {
    step: "teamInvited",
    title: "Invite your team",
    description: "Invite auditors, certifiers and colleagues so they can act on their own.",
    href: "/settings?tab=members",
    minutes: 3,
    required: false,
    locked: false,
  },
  firstDraft: {
    step: "firstDraft",
    title: "Enter your first certificate",
    description: "Enter a Halal certificate to instantly see your provisional score.",
    href: "/certificates/new",
    minutes: 2,
    required: false,
    locked: false,
  },
  firstCertificate: {
    step: "firstCertificate",
    title: "Confirm your certificate (official score)",
    description: "Enter a certificate in the previous step first.",
    href: "/certificates",
    minutes: 4,
    required: false,
    locked: true,
  },
  firstDocument: {
    step: "firstDocument",
    title: "Upload your first document",
    description: "HAS manual, policy, audit report and laboratory analyses live here.",
    href: "/documents/new",
    minutes: 3,
    required: false,
    locked: false,
  },
  firstSupplier: {
    step: "firstSupplier",
    title: "Register your first supplier",
    description: "Link suppliers to raw materials to keep the chain traceable.",
    href: "/suppliers/new",
    minutes: 3,
    required: false,
    locked: false,
  },
  firstAudit: {
    step: "firstAudit",
    title: "Schedule your first internal audit",
    description: "Internal halal audit — at least once a year per premises.",
    href: "/audits/new",
    minutes: 5,
    required: false,
    locked: false,
  },
  dashboardViewed: {
    step: "dashboardViewed",
    title: "View your compliance score",
    description: "Your real-time JAKIM compliance score, with the gaps to fix.",
    href: "/dashboard",
    minutes: 1,
    required: false,
    locked: false,
  },
  ihcsManualCreated: {
    step: "ihcsManualCreated",
    title: "Create your IHCS manual",
    description: "Small-industry manual aligned with MHMS 2020.",
    href: "/ihcs/manual/new",
    minutes: 8,
    required: false,
    locked: false,
  },
  halalPolicyActive: {
    step: "halalPolicyActive",
    title: "Activate your Halal policy",
    description: "Signed and disseminated — required by MHMS §5(2).",
    href: "/has/policy/new",
    minutes: 4,
    required: false,
    locked: false,
  },
  rawMaterialsMapped: {
    step: "rawMaterialsMapped",
    title: "Map your raw materials",
    description: "Link every raw material to a validated supplier certificate.",
    href: "/raw-materials/new",
    minutes: 6,
    required: false,
    locked: false,
  },
  firstBatchTraced: {
    step: "firstBatchTraced",
    title: "Trace your first batch",
    description: "Forward and backward traceability from farm to finished product.",
    href: "/traceability/batches/new",
    minutes: 5,
    required: false,
    locked: false,
  },
};

export function applicableStepsForRegime(regime: "HAS" | "IHCS" | "STRICT"): OnboardingStep[] {
  return regime === "IHCS" ? [...IHCS_APPLICABLE_STEPS] : [...HAS_APPLICABLE_STEPS];
}

export function computeProgress(
  state: OnboardingStepState,
  applicable: OnboardingStep[],
): {
  completed: number;
  percent: number;
  phase1Complete: boolean;
  phase2Complete: boolean;
  fullyCompleted: boolean;
} {
  const completed = applicable.filter((step) => state[step]).length;
  const percent = applicable.length === 0 ? 0 : Math.round((completed / applicable.length) * 100);
  const phase1Complete = ["heDesignated", "firstCertificate"].every(
    (step) => state[step as OnboardingStep],
  );
  const phase2Complete = ["firstAudit", "firstSupplier", "firstBatchTraced"].every(
    (step) => state[step as OnboardingStep],
  );
  return {
    completed,
    percent,
    phase1Complete,
    phase2Complete,
    fullyCompleted: completed === applicable.length && applicable.length > 0,
  };
}
