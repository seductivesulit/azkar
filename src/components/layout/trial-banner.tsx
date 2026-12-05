import Link from "next/link";
import { AlertTriangle, Lock } from "lucide-react";
import type { SubscriptionSummary } from "@/lib/data/organization";

/**
 * Trial and billing banner. The state machine mirrors the production banner
 * (`1n-se2e58lsq4.js`): TRIALING warns in the last four days, while
 * TRIAL_EXPIRED, CANCELED and INVOICE_PENDING switch the app to read-only.
 *
 * Every clock comparison is supplied by the data layer (`getSubscription`) so
 * this component stays a pure render function.
 */
export function TrialBanner({ subscription }: { subscription: SubscriptionSummary | null }) {
  if (!subscription) return null;

  const status = subscription.status;

  let tone: "warning" | "error" | null = null;
  let message: React.ReactNode = null;
  let callToAction = "Choose a plan";

  if (status === "TRIALING") {
    const remaining = subscription.trialDaysRemaining;
    if (remaining === null || remaining > 4) return null;
    tone = "warning";
    message =
      remaining === 0 ? (
        <>Your trial ends today.</>
      ) : (
        <>Your trial ends in {remaining} day(s).</>
      );
  } else if (status === "TRIAL_EXPIRED") {
    const elapsed = subscription.trialDaysElapsed;
    tone = "error";
    message =
      elapsed !== null && elapsed >= 60 ? (
        <>
          <strong>Read-only mode</strong> — your trial ended at least 60 days ago. Your data remains
          accessible and is not deleted.
        </>
      ) : elapsed !== null && elapsed >= 30 ? (
        <>
          <strong>Read-only mode</strong> — your trial ended at least 30 days ago. Your data remains
          accessible and is not deleted.
        </>
      ) : (
        <>
          <strong>Read-only mode</strong> — your trial has ended. Your data remains accessible; choose
          a plan to resume editing.
        </>
      );
  } else if (status === "CANCELED") {
    tone = "error";
    message = (
      <>
        <strong>Read-only mode</strong> — your subscription has been cancelled. Your data remains
        accessible; choose a plan to resume editing.
      </>
    );
  } else if (status === "INVOICE_PENDING") {
    tone = "warning";
    message = (
      <>
        <strong>Invoice requested</strong> — we send it within one business day. The app stays
        read-only until activation.
      </>
    );
    callToAction = "View billing";
  } else if (status === "PAST_DUE") {
    tone = "warning";
    message = (
      <>
        <strong>Payment failed</strong> — update your payment method to avoid interruption.
      </>
    );
    callToAction =
      subscription.billingMethod === "CARD" ? "Manage subscription" : "View billing";
  } else if (status === "ACTIVE" && subscription.billingMethod === "INVOICE") {
    if (!subscription.currentPeriodEnd || !subscription.periodEnded) {
      return null;
    }
    const periodEnd = new Date(subscription.currentPeriodEnd);
    tone = "warning";
    message = (
      <>
        <strong>Subscription lapsed</strong> — renew it before {periodEnd.toISOString().slice(0, 10)} to
        keep editing open. Your data remains accessible.
      </>
    );
    callToAction = "View billing";
  }

  if (!tone) return null;

  return (
    <div
      role="status"
      data-testid="trial-banner"
      data-status={status ?? undefined}
      className={[
        "flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b px-4 py-2.5 text-[15px] text-tq-ink md:px-[clamp(16px,2.5vw,32px)]",
        tone === "warning" ? "border-tq-warn-line bg-tq-warn-wash" : "border-tq-bad-line bg-tq-bad-wash",
      ].join(" ")}
    >
      <div className="flex min-w-0 flex-[1_1_320px] items-start gap-2.5">
        <span
          className={[
            "mt-[3px] flex shrink-0",
            tone === "warning" ? "text-tq-warn" : "text-tq-bad",
          ].join(" ")}
          aria-hidden="true"
        >
          {tone === "warning" ? (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          ) : (
            <Lock className="h-4 w-4 shrink-0" />
          )}
        </span>
        <span className="min-w-0 [&_strong]:font-semibold">{message}</span>
      </div>
      <Link
        href="/settings?tab=billing"
        className="inline-flex h-8 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-tq-ln bg-transparent px-3 text-xs font-medium text-tq-ink transition-colors hover:bg-tq-fill"
      >
        {callToAction}
      </Link>
    </div>
  );
}
