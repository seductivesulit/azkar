"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, ChevronUp, Clock, Info } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge, Button, ButtonLink, Progress } from "@/components/ui/primitives";
import type {
  AlertItem,
  DashboardViewData,
  OnboardingCard,
  ReadinessData,
} from "@/components/dashboard/dashboard-types";
import { translate, type Locale } from "@/lib/i18n";
import { recommendationCta, recommendationPillarLabel } from "@/lib/i18n/compliance-ui";
import { cn } from "@/lib/utils";

function localizeAlert(alert: AlertItem, locale: Locale): { title: string; description: string } {
  return {
    title: translate(alert.title, locale),
    description: translate(alert.description, locale),
  };
}

function OnboardingStrip({
  data,
  locale,
}: {
  data: DashboardViewData["onboarding"];
  locale: Locale;
}) {
  const [expanded, setExpanded] = useState(true);
  const percent = data.total === 0 ? 0 : Math.round((data.completed / data.total) * 100);

  const renderCard = (card: OnboardingCard) => {
    const body = (
      <>
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-medium text-tq-ink">{translate(card.title, locale)}</p>
          {card.required ? (
            <span className="shrink-0 text-xs font-medium text-tq-bad">
              {translate("Required", locale)}
            </span>
          ) : null}
        </div>
        <p className="flex-1 text-xs text-tq-mut">{translate(card.description, locale)}</p>
        <span className="flex items-center gap-1 text-xs text-tq-ctl">
          <Clock className="size-3" aria-hidden />
          {card.minutes} min
        </span>
      </>
    );

    if (card.locked) {
      return <div className="tq-card flex h-full flex-col gap-2 p-4 opacity-70">{body}</div>;
    }

    if (card.href === "/dashboard") {
      return (
        <button
          type="button"
          className="tq-card flex h-full flex-col gap-2 p-4 text-left transition-colors hover:border-accent-primary"
        >
          {body}
        </button>
      );
    }

    return (
      <Link
        href={card.href}
        className="tq-card flex h-full flex-col gap-2 p-4 transition-colors hover:border-accent-primary"
      >
        {body}
      </Link>
    );
  };

  return (
    <section className="tq-panel p-4" aria-label={translate("Onboarding", locale)}>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className="gap-3"
        >
          <span className="flex flex-col items-start">
            <span className="text-xs text-tq-mut">
              {translate("View your compliance score", locale)}
            </span>
            <span className="text-sm font-semibold text-tq-ink">
              {data.completed}/{data.total} {percent}%
            </span>
          </span>
          {expanded ? (
            <ChevronUp className="size-4" aria-hidden />
          ) : (
            <ChevronDown className="size-4" aria-hidden />
          )}
        </Button>
        {expanded ? (
          <Button variant="ghost" size="sm" onClick={() => setExpanded(false)}>
            {translate("Close", locale)}
          </Button>
        ) : null}
      </div>

      {expanded ? (
        <>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {data.cards.map((card) => (
              <li key={card.key}>{renderCard(card)}</li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-tq-mut">
            {translate(
              "Are your registers already in files? Drop them in: AZKAR recognises raw materials and certificates.",
              locale,
            )}
          </p>
          <Link
            href="/import"
            className="mt-2 inline-flex text-xs font-medium text-tq-ink hover:underline"
          >
            {translate("Import", locale)}
          </Link>
        </>
      ) : null}
    </section>
  );
}

function AuditBanner({ show, href, locale }: { show: boolean; href: string; locale: Locale }) {
  if (!show) return null;

  return (
    <section className="tq-panel p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-tq-mut">
        {translate("Do this first", locale)}
      </p>
      <h2 className="mt-1 text-base font-semibold text-tq-ink">
        {translate("No internal halal audit recorded yet", locale)}
      </h2>
      <p className="text-sm text-tq-mut">
        {translate("Internal halal audit — at least once a year per premises (§5(5)(b))", locale)}
      </p>
      <Link
        href={href}
        className="mt-2 inline-flex text-sm font-medium text-tq-ink hover:underline"
      >
        {translate("Schedule", locale)}
      </Link>
    </section>
  );
}

function ReadinessWidget({ data, locale }: { data: ReadinessData; locale: Locale }) {
  return (
    <section aria-label={translate("Compliance readiness", locale)} className="tq-card p-5">
      <h2 className="text-base font-semibold text-tq-ink">
        {translate("Compliance readiness", locale)}
      </h2>
      {data.status === "NO_DATA" ? (
        <div className="flex flex-col items-center gap-2 py-6 text-center">
          <Info className="size-6 text-tq-ctl" aria-hidden />
          <p className="text-sm font-medium text-tq-ink">
            {translate("No compliance data", locale)}
          </p>
          <p className="max-w-sm text-sm text-tq-mut">
            {translate("Enter a certificate to see your JAKIM compliance score.", locale)}
          </p>
          <ButtonLink variant="outline" size="sm" href="/certificates/new" className="mt-2">
            {translate("Add your first certificate", locale)}
          </ButtonLink>
        </div>
      ) : (
        <div className="mt-4">
          <p className="text-3xl font-semibold text-tq-ink">{data.score}</p>
          <ul className="mt-4 space-y-2">
            {Object.entries(data.breakdown).map(([pillar, value]) => (
              <li key={pillar}>
                <div className="flex items-center justify-between text-xs text-tq-mut">
                  <span>{pillar.replace(/([A-Z])/g, " $1")}</span>
                  <span>{value}</span>
                </div>
                <Progress
                  value={value}
                  className="mt-1"
                  tone={value >= 70 ? "success" : value >= 40 ? "warning" : "danger"}
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function NextActionsWidget({
  recommendations,
  locale,
}: {
  recommendations: DashboardViewData["readiness"]["recommendations"];
  locale: Locale;
}) {
  const [filter, setFilter] = useState<"all" | "blocking" | "priority">("all");

  const blocking = recommendations.filter((item) => item.urgency === "CRITICAL");
  const priority = recommendations.filter((item) => item.urgency === "HIGH");
  const visible = useMemo(() => {
    if (filter === "blocking") return blocking;
    if (filter === "priority") return priority;
    return recommendations;
  }, [blocking, priority, filter, recommendations]);

  return (
    <section aria-label={translate("Next actions", locale)} className="tq-card flex flex-col">
      <div className="px-5 pb-3 pt-4">
        <h2 className="text-[15px] font-medium text-tq-mut">{translate("Next actions", locale)}</h2>
        <p className="text-sm text-tq-mut">
          {translate("Ranked by impact, then by urgency", locale)}
        </p>
      </div>

      <div
        role="group"
        aria-label={translate("Filter actions", locale)}
        className="flex gap-2 px-5 pb-3"
      >
        {(
          [
            ["all", `${translate("All", locale)} ${recommendations.length}`],
            ["blocking", `${translate("Blocking", locale)} ${blocking.length}`],
            ["priority", `${translate("Priority", locale)} ${priority.length}`],
          ] as const
        ).map(([value, label]) => (
          <Button
            key={value}
            size="sm"
            variant={filter === value ? "default" : "outline"}
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {label}
          </Button>
        ))}
      </div>

      <ul>
        {visible.map((item) => (
          <li
            key={item.id}
            className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-tq-ln px-5 py-4 transition-colors hover:bg-tq-sub"
          >
            <div className="flex min-w-0 flex-[999_1_320px] flex-col gap-1">
              <p className="text-base font-semibold leading-snug text-tq-ink">
                {translate(item.description, locale)}
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-2">
                <Badge tone={item.urgency === "CRITICAL" ? "danger" : "warning"}>
                  <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-current" />
                  {item.urgency === "CRITICAL"
                    ? translate("Blocking", locale)
                    : translate("Priority", locale)}
                </Badge>
                <Badge tone="neutral">{recommendationPillarLabel(item.pilier, locale)}</Badge>
              </p>
            </div>
            <p className="shrink-0 basis-[84px] text-right font-semibold tabular-nums text-tq-ok">
              {item.impact > 0 ? item.impact : ""}
            </p>
            <ButtonLink variant="outline" href={item.href}>
              {recommendationCta(item.id, locale)}
            </ButtonLink>
          </li>
        ))}
      </ul>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-tq-ln px-4 py-3.5 md:px-5">
        <span />
        <Link
          href="/alerts"
          className="font-medium text-tq-ink underline underline-offset-[3px] hover:text-tq-ok"
        >
          {translate("View all", locale)} {recommendations.length} {translate("alerts", locale)}
        </Link>
      </div>
    </section>
  );
}

function ComingUpWidget({
  deadlines,
  locale,
}: {
  deadlines: DashboardViewData["deadlines"];
  locale: Locale;
}) {
  return (
    <section aria-label={translate("Coming up", locale)} className="tq-card">
      <h2 className="px-5 pb-3 pt-4 text-[15px] font-medium text-tq-mut">
        {translate("Coming up", locale)}
      </h2>
      <div className="flex flex-col gap-0.5 border-t border-tq-ln px-5 py-3.5">
        <h3 className="font-semibold text-tq-ink">
          {translate(`Deadlines, next ${deadlines.horizonDays} days`, locale)}
        </h3>
        {deadlines.items.length === 0 ? (
          <p className="text-tq-mut">
            {translate("Nothing due.", locale)}{" "}
            <Link
              href="/calendar"
              className="font-medium text-tq-ink underline underline-offset-[3px] hover:text-tq-ok"
            >
              {translate("Open calendar", locale)}
            </Link>
          </p>
        ) : (
          <>
            <ul className="space-y-1">
              {deadlines.items.slice(0, 5).map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 text-sm">
                  <Link href={item.link} className="truncate text-tq-ink hover:underline">
                    {item.title}
                  </Link>
                  <span className="shrink-0 text-xs text-tq-mut">{item.daysUntil}d</span>
                </li>
              ))}
            </ul>
            <p className="mt-1 text-tq-mut">
              <Link
                href="/calendar"
                className="font-medium text-tq-ink underline underline-offset-[3px] hover:text-tq-ok"
              >
                {translate("Open calendar", locale)}
              </Link>
            </p>
          </>
        )}
      </div>
    </section>
  );
}

function CoverageGrade({ ratio }: { ratio: number }) {
  const grade = ratio >= 86 ? "A" : ratio >= 70 ? "B" : ratio >= 50 ? "C" : "D";
  return (
    <span className="inline-flex size-8 items-center justify-center rounded-md bg-tq-fill text-sm font-semibold text-tq-ink">
      {grade}
    </span>
  );
}

function DetailedIndicators({ data, locale }: { data: DashboardViewData; locale: Locale }) {
  const [expanded, setExpanded] = useState(false);
  const [chartMetric, setChartMetric] = useState<"quantities" | "ncr">("ncr");
  const [period, setPeriod] = useState<"30" | "90">("30");

  const chartData = useMemo(() => {
    const rows = data.indicators.timeline;
    return period === "30" ? rows.slice(-30) : rows.slice(-90);
  }, [data.indicators.timeline, period]);

  const trendData = useMemo(() => {
    const trend = data.stats.ncrTrend90d;
    return (["critical", "major", "minor", "observation"] as const).map((key) => ({
      name: key.charAt(0).toUpperCase() + key.slice(1),
      current: trend[key]?.current ?? 0,
    }));
  }, [data.stats.ncrTrend90d]);

  const criticalAlerts = data.alerts.filter(
    (alert) => alert.priority === "urgent" || alert.priority === "high",
  );
  const openNcrs = data.stats.ncrs.open;
  const resolutionRate = data.stats.ncrTrend90d.resolutionRate;

  return (
    <section
      aria-label={translate("Detailed indicators", locale)}
      className="mt-2 flex flex-col gap-6 border-t border-tq-ln pt-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h2 className="text-[17px] font-semibold leading-snug text-tq-ink">
            {translate("Detailed indicators", locale)}
          </h2>
          <p className="text-sm text-tq-mut">
            {translate(
              "Alerts, NCR trend, certificates, documents and progress over time.",
              locale,
            )}
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          aria-controls="dashboard-details"
        >
          {translate(expanded ? "Hide indicators" : "Show indicators", locale)}
          <ChevronDown
            className={cn("size-4 transition-transform", expanded && "rotate-180")}
            aria-hidden
          />
        </Button>
      </div>

      {expanded ? (
        <div id="dashboard-details" className="grid gap-4 lg:grid-cols-3">
          <section className="tq-card p-4 lg:col-span-1">
            <h3 className="text-sm font-semibold text-tq-ink">
              {translate("Critical Alerts", locale)}
            </h3>
            <p className="text-xs text-tq-mut">{translate("Urgent & High priority", locale)}</p>
            {criticalAlerts.length === 0 ? (
              <p className="mt-3 text-sm text-tq-mut">{translate("No alerts", locale)}</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {criticalAlerts.map((alert) => {
                  const localized = localizeAlert(alert, locale);
                  return (
                    <li key={alert.id}>
                      <Link href={alert.link} className="text-sm text-tq-ink hover:underline">
                        <span className="font-medium capitalize">{alert.priority}</span>{" "}
                        {localized.title} {localized.description}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
            <Link
              href="/alerts?priority=urgent,high"
              className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-tq-ink hover:underline"
            >
              {translate("View all", locale)} ({criticalAlerts.length})
              <ArrowRight className="size-3" aria-hidden />
            </Link>
          </section>

          <section className="tq-card p-4 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-tq-ink">
                {translate("NCR Trend vs previous period", locale)}
              </h3>
              <div role="group" aria-label={translate("Period", locale)} className="flex gap-1">
                <Button
                  size="sm"
                  variant="outline"
                  aria-pressed={period === "30"}
                  onClick={() => setPeriod("30")}
                >
                  30d
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  aria-pressed={period === "90"}
                  onClick={() => setPeriod("90")}
                >
                  90d
                </Button>
              </div>
            </div>
            <div className="mt-3 h-48 w-full">
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <LineChart data={trendData} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
                  <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
                  <XAxis dataKey="name" stroke="var(--chart-text)" fontSize={11} tickLine={false} />
                  <YAxis
                    stroke="var(--chart-text)"
                    fontSize={11}
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "var(--tq-over)",
                      border: "1px solid var(--tq-ln)",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line
                    type="monotone"
                    dataKey="current"
                    stroke="var(--chart-1)"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            {openNcrs === 0 ? (
              <>
                <p className="text-sm font-medium text-tq-ink">
                  {translate("No open NCRs", locale)}
                </p>
                <p className="text-xs text-tq-mut">
                  {translate("All non-conformances have been resolved", locale)}
                </p>
              </>
            ) : null}
            <p className="mt-2 text-xs text-tq-mut">
              {translate("Resolution rate", locale)} {resolutionRate.current}% ·{" "}
              {translate("Target", locale)}: {resolutionRate.target}% {resolutionRate.current}%
            </p>
          </section>

          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-3">
            <Link href="/ncrs" className="tq-card p-4 hover:border-accent-primary">
              <p className="text-2xl font-semibold text-tq-ink">{data.stats.ncrs.total}</p>
              <p className="text-xs text-tq-mut">{translate("Total NCRs", locale)}</p>
            </Link>
            <Link href="/certificates" className="tq-card p-4 hover:border-accent-primary">
              <p className="text-2xl font-semibold text-tq-ink">{data.stats.certificates.total}</p>
              <p className="text-xs text-tq-mut">
                {translate("Certificates", locale)} · {data.stats.certificates.active}{" "}
                {translate("Active", locale)}
              </p>
            </Link>
            <Link href="/documents" className="tq-card p-4 hover:border-accent-primary">
              <p className="text-2xl font-semibold text-tq-ink">{data.stats.documents.total}</p>
              <p className="text-xs text-tq-mut">{translate("Documents", locale)}</p>
            </Link>
            <Link href="/suppliers" className="tq-card p-4 hover:border-accent-primary">
              <p className="text-2xl font-semibold text-tq-ink">{data.stats.suppliers.total}</p>
              <p className="text-xs text-tq-mut">
                {translate("Suppliers", locale)} · {data.stats.suppliers.qualified}{" "}
                {translate("Qualified", locale)}
              </p>
            </Link>
          </div>

          <section className="tq-card p-4">
            <h3 className="text-sm font-semibold text-tq-ink">
              {translate("Certificate Health", locale)}
            </h3>
            {data.stats.certificateHealth.nextExpiry ? (
              <p className="mt-2 text-sm text-tq-ink">
                {new Date(data.stats.certificateHealth.nextExpiry).toISOString().slice(0, 10)}
              </p>
            ) : (
              <p className="mt-2 text-sm text-tq-mut">{translate("No data", locale)}</p>
            )}
          </section>

          <section className="tq-card p-4 lg:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-tq-ink">
                  {translate("Document Coverage", locale)}
                </h3>
                <p className="text-xs text-tq-mut">{translate("Key HAS documents", locale)}</p>
              </div>
              <CoverageGrade ratio={data.stats.documentCoverage.coverageRatio} />
            </div>
            <p className="mt-2 text-xs text-tq-mut">
              {translate("Coverage ratio", locale)} {data.stats.documentCoverage.coverageRatio}%
            </p>
            <ul className="mt-3 space-y-2">
              {data.stats.documentCoverage.byRequirement.map((requirement) => (
                <li
                  key={requirement.label}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <span className="text-tq-ink">
                    {requirement.label}
                    {requirement.required ? <span className="text-tq-bad"> *</span> : null}
                  </span>
                  <Badge
                    tone={
                      requirement.status === "PRESENT"
                        ? "success"
                        : requirement.required
                          ? "danger"
                          : "neutral"
                    }
                  >
                    {requirement.count}
                  </Badge>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-tq-mut">{translate("* Required MHMS 2020", locale)}</p>
          </section>

          <section className="tq-card p-4 lg:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-tq-ink">
                {translate("Time analysis", locale)}
              </h3>
              <div className="flex gap-1" role="group">
                <Button
                  size="sm"
                  variant="outline"
                  aria-pressed={chartMetric === "quantities"}
                  onClick={() => setChartMetric("quantities")}
                >
                  {translate("Quantities", locale)}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  aria-pressed={chartMetric === "ncr"}
                  onClick={() => setChartMetric("ncr")}
                >
                  {translate("NCR Resolution", locale)}
                </Button>
              </div>
            </div>
            <div className="mt-3 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <AreaChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
                  <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
                  <XAxis
                    dataKey="month"
                    stroke="var(--chart-text)"
                    fontSize={11}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="var(--chart-text)"
                    fontSize={11}
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "var(--tq-over)",
                      border: "1px solid var(--tq-ln)",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  {chartMetric === "quantities" ? (
                    <>
                      <Area
                        type="monotone"
                        dataKey="certificates"
                        stroke="var(--chart-1)"
                        fill="var(--chart-1)"
                        fillOpacity={0.15}
                      />
                      <Area
                        type="monotone"
                        dataKey="documents"
                        stroke="var(--chart-2)"
                        fill="var(--chart-2)"
                        fillOpacity={0.15}
                      />
                    </>
                  ) : (
                    <>
                      <Line
                        type="monotone"
                        dataKey="ncrs"
                        stroke="var(--chart-4)"
                        strokeWidth={2}
                        dot={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="ncrsResolved"
                        stroke="var(--chart-1)"
                        strokeWidth={2}
                        dot={false}
                      />
                    </>
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>
            {chartMetric === "ncr" && openNcrs === 0 ? (
              <p className="mt-2 text-xs text-tq-mut">
                {translate("No open NCRs in this period", locale)}
              </p>
            ) : null}
          </section>
        </div>
      ) : null}
    </section>
  );
}

export function DashboardView({ data, locale }: { data: DashboardViewData; locale: Locale }) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-tq-ink">
            {translate("Dashboard", locale)}
          </h1>
          <p className="mt-1 text-sm text-tq-mut">
            {translate("Real-time overview of your Halal compliance", locale)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ButtonLink variant="outline" size="sm" href="/import">
            {translate("Import", locale)}
          </ButtonLink>
          <Button
            size="sm"
            disabled={!data.gates.canCreateAudit}
            title={
              data.gates.heRequired && !data.gates.canCreateAudit ? data.gates.heTooltip : undefined
            }
          >
            {translate("New Audit", locale)}
          </Button>
          <Button
            size="sm"
            disabled={!data.gates.canCreateNcr}
            title={
              data.gates.heRequired && !data.gates.canCreateNcr ? data.gates.heTooltip : undefined
            }
          >
            {translate("New NCR", locale)}
          </Button>
        </div>
      </div>

      <OnboardingStrip data={data.onboarding} locale={locale} />
      <AuditBanner show={data.auditBanner.show} href={data.auditBanner.href} locale={locale} />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <ReadinessWidget data={data.readiness} locale={locale} />
        </div>
        <div className="lg:col-span-2">
          <NextActionsWidget recommendations={data.readiness.recommendations} locale={locale} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <ComingUpWidget deadlines={data.deadlines} locale={locale} />
        </div>
      </div>

      <DetailedIndicators data={data} locale={locale} />
    </div>
  );
}
