import { cookies } from "next/headers";
import { requireUser } from "@/lib/auth/guard";
import { getAlertSummary, getOrganization, getSubscription } from "@/lib/data/organization";
import { resolveLocale } from "@/lib/i18n";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { TrialBanner } from "@/components/layout/trial-banner";
import { FloatingActions } from "@/components/layout/floating-actions";
import { COPYRIGHT } from "@/components/layout/brand";
import { MobileNav } from "@/components/layout/mobile-nav";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const context = await requireUser();
  const [organization, subscription, alertSummary, cookieStore] = await Promise.all([
    getOrganization(context.organizationId),
    getSubscription(context.organizationId),
    getAlertSummary(context.organizationId),
    cookies(),
  ]);

  const locale = resolveLocale(cookieStore.get("azkar-locale")?.value);
  const organizationName = organization?.name ?? "AZKAR";

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        role={context.role}
        organizationName={organizationName}
        alertCount={alertSummary.stats.total}
      />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Topbar
          organizationName={organizationName}
          name={context.user.name ?? context.user.email ?? "User"}
          email={context.user.email ?? ""}
          role={context.user.role ?? "COMPANY_USER"}
          locale={locale}
        />
        <TrialBanner subscription={subscription} />
        <main className="tq-scroll flex-1 overflow-y-auto bg-tq-bg p-4 pb-24 md:p-6 md:pb-6">
          {children}
          <footer className="mt-10 border-t border-tq-ln py-5 text-center text-xs text-tq-mut">
            {COPYRIGHT}
          </footer>
        </main>
      </div>
      <FloatingActions />
      <MobileNav role={context.role} alertCount={alertSummary.stats.total} />
    </div>
  );
}
