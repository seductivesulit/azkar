import { NextResponse } from "next/server";
import { resolveApiSession } from "@/lib/api/session";
import { loadOnboardingContext } from "@/lib/data/onboarding";
import { PERSISTED_ONBOARDING_STEPS } from "@/lib/domain/onboarding";

export async function GET() {
  const result = await resolveApiSession();
  if (!result.ok) return result.response;

  const { user, organizationId } = result.session.context;
  const context = await loadOnboardingContext(user.id, organizationId);
  const { state, record } = context;

  return NextResponse.json({
    onboarding: {
      id: record.id,
      userId: record.userId,
      completedSteps: PERSISTED_ONBOARDING_STEPS.filter((step) => state[step]),
      dismissed: context.dismissedAt !== null,
      lastChangelogReadAt: null,
      organizationId: record.organizationId,
      orgProfileCompleted: state.orgProfileCompleted,
      heDesignated: state.heDesignated,
      teamInvited: state.teamInvited,
      firstCertificate: state.firstCertificate,
      firstDocument: state.firstDocument,
      firstSupplier: state.firstSupplier,
      firstAudit: state.firstAudit,
      dashboardViewed: state.dashboardViewed,
      ihcsManualCreated: state.ihcsManualCreated,
      halalPolicyActive: state.halalPolicyActive,
      rawMaterialsMapped: state.rawMaterialsMapped,
      firstBatchTraced: state.firstBatchTraced,
      phase1CompletedAt: null,
      fullyCompletedAt: null,
      dismissedAt: context.dismissedAt?.toISOString() ?? null,
      createdAt: record.createdAt?.toISOString() ?? null,
      updatedAt: record.updatedAt?.toISOString() ?? null,
    },
  });
}
